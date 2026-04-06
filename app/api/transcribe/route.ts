import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

export const runtime = 'nodejs'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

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

    if (audioBlob.size < 1000) {
      return NextResponse.json({ text: '' })
    }

    const buffer = Buffer.from(await audioBlob.arrayBuffer())
    const mimeType = audioBlob.type || 'audio/webm'
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm'
    const file = new File([buffer], `audio.${ext}`, { type: mimeType })

    console.log('file type:', file.type, 'file name:', file.name, 'buffer:', buffer.length)

    const result = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo',
      language: 'ko',
    })

    console.log('✅ transcription success')
    return NextResponse.json({ text: result.text })
  } catch (e: any) {
    console.error('🔥 full error:', e)
    console.error('🔥 message:', e?.message)
    console.error('🔥 status:', e?.status)
    console.error('🔥 name:', e?.name)
    console.error('🔥 response:', e?.response)
    console.error('🔥 error:', e?.error)

    try {
      console.error('🔥 json:', JSON.stringify(e, null, 2))
    } catch {}

    return NextResponse.json(
      { error: 'STT 오류', detail: e?.message || 'unknown error' },
      { status: 500 }
    )
  }
}
