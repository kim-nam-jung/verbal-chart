'use client'
// lib/hooks/useAudioInput.ts
//
// ★ 플랫폼 교체 포인트 ★
// 지금: 브라우저 MediaRecorder
// 모바일앱: React Native Audio 모듈로 교체
// 스마트워치: 워치 → 폰 경유로 교체
// 데스크톱: Electron IPC로 교체
// → 이 훅 내부만 바꾸면 나머지 코드 전혀 안 건드려도 됨

import { useRef, useState, useCallback } from 'react'

export interface AudioInputState {
  isRecording: boolean
  startRecording: () => Promise<void>
  stopRecording: () => void
  onChunk: (callback: (blob: Blob) => void) => void
}

export function useAudioInput(): AudioInputState {
  const [isRecording, setIsRecording] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunkCallbackRef = useRef<((blob: Blob) => void) | null>(null)

  const onChunk = useCallback((callback: (blob: Blob) => void) => {
    chunkCallbackRef.current = callback
  }, [])

  const startRecording = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0 && chunkCallbackRef.current) {
        chunkCallbackRef.current(e.data)
      }
    }

    recorder.start(3000) // 3초마다 청크
    mediaRecorderRef.current = recorder
    setIsRecording(true)
  }, [])

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop()
    mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop())
    setIsRecording(false)
  }, [])

  return { isRecording, startRecording, stopRecording, onChunk }
}
