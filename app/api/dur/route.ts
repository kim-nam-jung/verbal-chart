// app/api/dur/route.ts
// ★ 이 파일은 얇게 유지 — 로직은 lib/services/charting/durService.ts에

import { NextRequest, NextResponse } from 'next/server'
import { checkDurWarnings } from '@/lib/services/charting/durService'

export async function POST(req: NextRequest) {
  try {
    const { plan } = await req.json()
    const result = await checkDurWarnings(plan)
    return NextResponse.json(result)

  } catch (e) {
    console.error('dur error:', e)
    return NextResponse.json({ warnings: [] })
  }
}
