// app/api/soap/route.ts
// ★ 이 파일은 얇게 유지 — 로직은 lib/services/charting/soapGeneration.ts에

import { NextRequest, NextResponse } from 'next/server'
import { generateSoap } from '@/lib/services/charting/soapGeneration'

export async function POST(req: NextRequest) {
  try {
    const { transcript, specialty = 'obgyn' } = await req.json()

    if (!transcript?.trim()) {
      return NextResponse.json({ error: '내용 없음' }, { status: 400 })
    }

    const result = await generateSoap(transcript, specialty)
    return NextResponse.json(result)

  } catch (e: any) {
    console.error('soap error:', e)
    return NextResponse.json({ error: 'SOAP 생성 오류' }, { status: 500 })
  }
}
