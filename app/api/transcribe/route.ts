// app/api/transcribe/route.ts
// ★ 이 파일은 얇게 유지 — 로직은 lib/services/charting/transcription.ts에

import { NextRequest, NextResponse } from 'next/server'
import { transcribeAudio } from '@/lib/services/charting/transcription'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audioBlob = formData.get('audio') as Blob | null

    if (!audioBlob) {
      return NextResponse.json({ error: '오디오 없음' }, { status: 400 })
    }

    const result = await transcribeAudio(audioBlob)
    return NextResponse.json(result)

  } catch (e: any) {
    console.error('transcribe error:', e)
    return NextResponse.json(
      { error: 'STT 오류', detail: e?.message ?? 'unknown' },
      { status: 500 }
    )
  }
}
