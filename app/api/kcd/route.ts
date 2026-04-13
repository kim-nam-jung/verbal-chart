// app/api/kcd/route.ts
// ★ 이 파일은 얇게 유지 — 로직은 lib/services/charting/kcdService.ts에

import { NextRequest, NextResponse } from 'next/server'
import { extractKcdCodes } from '@/lib/services/charting/kcdService'

export async function POST(req: NextRequest) {
  try {
    const { assessment, plan } = await req.json()
    const codes = await extractKcdCodes(assessment, plan)
    return NextResponse.json({ codes })

  } catch (e) {
    console.error('kcd error:', e)
    return NextResponse.json({ codes: [] })
  }
}
