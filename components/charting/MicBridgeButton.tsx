'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

type Status = 'idle' | 'waiting' | 'connected' | 'ended'

interface Props {
  onTranscript: (text: string) => void
  onModeChange?: (mode: 'local' | 'mobile') => void
  disabled?: boolean
}

export default function MicBridgeButton({ onTranscript, onModeChange, disabled }: Props) {
  const [status, setStatus] = useState<Status>('idle')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const supabase = createClient()

  async function startSession() {
    setStatus('waiting')
    const res = await fetch('/api/mic-session/create', { method: 'POST' })
    if (!res.ok) {
      setStatus('idle')
      return
    }
    const { session_id } = await res.json()
    setSessionId(session_id)
  }

  async function endSession() {
    if (!sessionId) return
    await supabase
      .from('mic_sessions')
      .update({ status: 'ended' })
      .eq('id', sessionId)
    setStatus('idle')
    setSessionId(null)
    onModeChange?.('local')
  }

  // 폰이 connected로 바꾸면 감지
  useEffect(() => {
    if (!sessionId) return

    const channel = supabase
      .channel(`mic-session-${sessionId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'mic_sessions',
          filter: `id=eq.${sessionId}`,
        },
        (payload) => {
          const newStatus = payload.new.status as Status
          setStatus(newStatus)
          if (newStatus === 'connected') {
            onModeChange?.('mobile')
          }
          if (newStatus === 'ended') {
            setSessionId(null)
            onModeChange?.('local')
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [sessionId])

  // 폰이 보낸 transcript 수신
  useEffect(() => {
    if (!sessionId || status !== 'connected') return

    const channel = supabase
      .channel(`mic-transcript-${sessionId}`)
      .on('broadcast', { event: 'transcript' }, (payload) => {
        if (payload.payload?.text) {
          onTranscript(payload.payload.text)
        }
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [sessionId, status])

  if (status === 'idle') {
    return (
      <button
        onClick={startSession}
        disabled={disabled}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40"
      >
        📱 모바일 마이크
      </button>
    )
  }

  if (status === 'waiting') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-yellow-300 bg-yellow-50 text-sm text-yellow-700">
        <span className="animate-pulse">●</span>
        폰 앱 연결 대기 중…
        <button onClick={endSession} className="ml-2 text-xs text-gray-400 hover:text-gray-600">
          취소
        </button>
      </div>
    )
  }

  if (status === 'connected') {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-green-300 bg-green-50 text-sm text-green-700">
        <span className="animate-pulse">🎙</span>
        모바일 마이크 연결됨
        <button onClick={endSession} className="ml-2 text-xs text-gray-400 hover:text-gray-600">
          연결 해제
        </button>
      </div>
    )
  }

  return null
}
