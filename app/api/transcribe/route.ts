import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const audioBlob = formData.get('audio') as Blob
    if (!audioBlob) return NextResponse.json({ error: '오디오 없음' }, { status: 400 })

    // webm 대신 mp4로 시도 (Groq 호환성 더 좋음)
    const buffer = Buffer.from(await audioBlob.arrayBuffer())
    const file = new File([buffer], 'audio.mp4', { type: 'audio/mp4' })

    const result = await groq.audio.transcriptions.create({
      file,
      model: 'whisper-large-v3-turbo', // turbo가 훨씬 빠름
      language: 'ko',
    })

    return NextResponse.json({ text: result.text })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'STT 오류' }, { status: 500 })
  }
}
