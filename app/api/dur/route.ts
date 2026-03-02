import { NextRequest, NextResponse } from 'next/server'
import type { DurWarning } from '@/types'

function extractDrugs(text: string): string[] {
  const patterns = ['타이레놀','아세트아미노펜','이부프로펜','부루펜','아스피린','항생제','아목시실린','스테로이드','덱사메타손','항히스타민','세티리진','클라리스로마이신','메트포르민','와파린']
  return patterns.filter(d => text.includes(d))
}

function getFallbackWarnings(drugs: string[]): DurWarning[] {
  const w: DurWarning[] = []
  const has = (d: string) => drugs.some(x => x.includes(d))

  if (has('아스피린') && has('이부프로펜'))
    w.push({ drug: '아스피린 + 이부프로펜', warning: 'NSAIDs 중복 — 위장관 출혈 위험 증가', severity: 'high' })
  if (has('와파린') && has('아스피린'))
    w.push({ drug: '와파린 + 아스피린', warning: '출혈 위험 현저히 증가 — 병용 금기 검토', severity: 'high' })
  if (has('항생제') && has('스테로이드'))
    w.push({ drug: '항생제 + 스테로이드', warning: '면역 억제로 감염 악화 가능성', severity: 'medium' })
  if (has('클라리스로마이신') && has('메트포르민'))
    w.push({ drug: '클라리스로마이신 + 메트포르민', warning: '젖산증 위험 증가', severity: 'medium' })
  return w
}

export async function POST(req: NextRequest) {
  try {
    const { plan } = await req.json()
    if (!plan?.trim()) return NextResponse.json({ warnings: [] })

    const drugs = extractDrugs(plan)
    if (!drugs.length) return NextResponse.json({ warnings: [], detectedDrugs: [] })

    let warnings: DurWarning[] = []
    if (process.env.DUR_API_KEY) {
      try {
        const results = await Promise.all(drugs.map(async d => {
          const url = `https://apis.data.go.kr/1471000/DURPrdlstInfoService03/getDurPrdlstInfoList03?serviceKey=${process.env.DUR_API_KEY}&itemName=${encodeURIComponent(d)}&type=json&numOfRows=3`
          const res = await fetch(url)
          const data = await res.json()
          return (data?.body?.items ?? []).map((item: Record<string,string>) => ({
            drug: item.ITEM_NAME ?? d,
            warning: item.PROHBT_CONTENT ?? '병용 주의',
            severity: 'medium' as const,
          }))
        }))
        warnings = results.flat()
      } catch { warnings = getFallbackWarnings(drugs) }
    } else {
      warnings = getFallbackWarnings(drugs)
    }

    return NextResponse.json({ warnings, detectedDrugs: drugs })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ warnings: [] })
  }
}
