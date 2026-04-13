// lib/services/charting/transcription.ts
//
// ★ 플랫폼 교체 포인트 ★
// 지금: Groq Whisper API
// 나중 (데스크톱/온디바이스): 이 파일 내부만 교체하면 됨
// 나머지 코드는 STT가 어디서 오는지 알 필요 없음

import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

const MAX_SIZE = 24 * 1024 * 1024  // 24MB
const MIN_SIZE = 1000

export interface TranscribeResult {
  text: string
}

export async function transcribeAudio(audioBlob: Blob): Promise<TranscribeResult> {
  if (audioBlob.size < MIN_SIZE) return { text: '' }
  if (audioBlob.size > MAX_SIZE) throw new Error('오디오 파일이 너무 큽니다')

  const buffer = Buffer.from(await audioBlob.arrayBuffer())
  const mimeType = (audioBlob.type || 'audio/webm').split(';')[0]
  const ext = mimeType.includes('mp4') ? 'mp4' : mimeType.includes('ogg') ? 'ogg' : 'webm'
  const file = new File([buffer], `audio.${ext}`, { type: mimeType })

  // 재시도 로직 (ECONNRESET 대비)
  let lastError: any
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await groq.audio.transcriptions.create({
        file,
        model: 'whisper-large-v3-turbo',
        language: 'ko',
      })
      return { text: result.text }
    } catch (e: any) {
      lastError = e
      const isRetryable =
        e?.cause?.code === 'ECONNRESET' || e?.message?.includes('Connection error')
      if (!isRetryable || attempt === 3) break
      await new Promise(r => setTimeout(r, 1000 * attempt))
    }
  }
  throw lastError
}
