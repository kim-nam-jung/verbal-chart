import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

export const runtime = 'nodejs'
export const maxDuration = 60  // Vercel 함수 타임아웃 60초로 확장

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const MAX_SIZE = 24 * 1024 * 1024  // 24MB (Groq 제한 25MB보다 여유있게)
const MIN_SIZE = 1000

export async function POST(req: NextRequest) {
  try {
    console.log('🔥 /api/transcribe POST hit')
    console.log('content-type:', req.headers.get('content-type'))
    console.log('GROQ_API_KEY exists?', !!process.env.GROQ_API_KEY)

    const formData = await req.formData()
    const audioBlob = formData.get('audio') as Blob | null

    if (!audioBlob) {
      return NextResponse.json({ error: '오디오 없음' }, { status: 400 })
    }

    console.log('audioBlob type:', audioBlob.type, 'size:', audioBlob.size)

    if (audioBlob.size < MIN_SIZE) {
      return NextResponse.json({ text: '' })
    }

    if (audioBlob.size > MAX_SIZE) {
      console.warn('⚠️ 파일 크기 초과:', audioBlob.size)
      return NextResponse.json({ error: '오디오 파일이 너무 큽니다' }, { status: 400 })
    }

    const buffer = Buffer.from(await audioBlob.arrayBuffer())
    const mimeType = (audioBlob.type || 'audio/webm').split(';')[0]  // codec suffix 제거
    const ext = mimeType.includes('mp4') ? 'mp4' : mimeType.includes('ogg') ? 'ogg' : 'webm'
    const file = new File([buffer], `audio.${ext}`, { type: mimeType })

    console.log('file type:', file.type, 'file name:', file.name, 'buffer:', buffer.length)

    // 재시도 로직 (ECONNRESET 대비)
    let lastError: any
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const result = await groq.audio.transcriptions.create({
          file,
          model: 'whisper-large-v3-turbo',
          language: 'ko',
        })
        console.log(`✅ transcription success (attempt ${attempt})`)
        return NextResponse.json({ text: result.text })
      } catch (e: any) {
        lastError = e
        const isRetryable = e?.cause?.code === 'ECONNRESET' || e?.message?.includes('Connection error')
        if (!isRetryable || attempt === 3) break
        console.warn(`⚠️ attempt ${attempt} failed (${e?.cause?.code}), retrying...`)
        await new Promise(r => setTimeout(r, 1000 * attempt))  // 1초, 2초 대기 후 재시도
      }
    }

    throw lastError

  } catch (e: any) {
    console.error('🔥 full error:', e)
    console.error('🔥 message:', e?.message)
    console.error('🔥 status:', e?.status)
    console.error('🔥 name:', e?.name)
    console.error('🔥 response:', e?.response)
    console.error('🔥 error:', e?.error)
    try { console.error('🔥 json:', JSON.stringify(e, null, 2)) } catch {}
    return NextResponse.json(
      { error: 'STT 오류', detail: e?.message || 'unknown error' },
      { status: 500 }
    )
  }
}
