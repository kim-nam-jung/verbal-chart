'use client'
import { useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { SPECIALTIES } from '@/lib/specialties'

interface Props {
  userName: string
  isRecording: boolean
  isProcessing: boolean
  specialty: string
  onSpecialtyChange: (id: string) => void
  onStart: () => void
  onStop: () => void
  onReset: () => void
  onCopyAll: () => void
  creditMinutes: number | null
  disableLocalMic?: boolean
}

export default function ChartHeader({
  userName, isRecording, isProcessing,
  specialty, onSpecialtyChange,
  onStart, onStop, onReset, onCopyAll,
  creditMinutes,
  disableLocalMic = false,
}: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentSpecialty = SPECIALTIES.find(s => s.id === specialty) ?? SPECIALTIES[0]

  const creditColor = () => {
    if (creditMinutes === null) return 'text-gray-400'
    if (creditMinutes <= 10) return 'text-red-500'
    if (creditMinutes <= 30) return 'text-amber-500'
    return 'text-green-600'
  }

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSpecialtySelect = async (id: string) => {
    setOpen(false)
    if (id === specialty) return
    setSaving(true)
    try {
      onSpecialtyChange(id)
      await fetch('/api/user/specialty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ specialty: id }),
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.push('/')}
          className="text-lg font-bold text-green-800 hover:text-green-600 transition-colors cursor-pointer"
        >
          VerbalChart
        </button>
        <span className="text-sm text-gray-500">{userName}</span>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(prev => !prev)}
            disabled={isRecording}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors
              ${isRecording
                ? 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                : 'border-green-100 bg-green-50 text-green-700 hover:bg-green-100'
              }`}
          >
            {saving ? (
              <span className="w-3 h-3 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>🏥</span>
            )}
            {currentSpecialty.name}
            {!isRecording && (
              <svg className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            )}
          </button>

          {open && (
            <div className="absolute left-0 top-full mt-1 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-50 py-1 animate-fadeIn">
              {SPECIALTIES.map(sp => (
                <button
                  key={sp.id}
                  onClick={() => handleSpecialtySelect(sp.id)}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-center justify-between
                    ${sp.id === specialty
                      ? 'bg-green-50 text-green-700 font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  {sp.name}
                  {sp.id === specialty && <span className="text-green-500">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {isProcessing && (
          <span className="flex items-center gap-1.5 text-xs text-green-600">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse2" />
            AI 분석 중...
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {creditMinutes !== null && (
          <a
            href="/charge"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors
              ${creditMinutes <= 10
                ? 'border-red-200 bg-red-50 text-red-500 hover:bg-red-100'
                : creditMinutes <= 30
                  ? 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100'
                  : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100'
              }`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M12 6v6l4 2"/>
            </svg>
            <span className={creditColor()}>
              {creditMinutes}분 남음
            </span>
            {creditMinutes <= 30 && (
              <span className="text-xs opacity-70">충전 →</span>
            )}
          </a>
        )}

        <a href="/presets" className="px-3 py-1.5 text-xs text-green-700 hover:text-green-900 font-medium transition-colors">
          내 프리셋
        </a>
        <span className="hidden md:block text-xs text-gray-400 mr-2">⌘ + Enter = 전체 복사</span>
        <button onClick={onCopyAll}
          className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium">
          📋 전체 복사
        </button>
        <button onClick={onReset}
          className="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium">
          🔄 초기화
        </button>

        {isRecording ? (
          <button onClick={onStop}
            className="flex items-center gap-2 px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-semibold transition-colors">
            <span className="w-2 h-2 bg-white rounded-sm" />
            진료 종료
          </button>
        ) : (
          <button
            onClick={onStart}
            disabled={disableLocalMic}
            title={disableLocalMic ? '모바일 마이크 연결 중 — PC 마이크 사용 불가' : undefined}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors
              ${disableLocalMic
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-green-700 hover:bg-green-800 text-white'
              }`}
          >
            <span className={`w-2 h-2 rounded-full ${disableLocalMic ? 'bg-gray-400' : 'bg-red-400 animate-pulse2'}`} />
            진료 시작
          </button>
        )}

        <button onClick={handleSignOut}
          className="ml-2 text-xs text-gray-400 hover:text-gray-600 transition-colors">
          로그아웃
        </button>
      </div>
    </header>
  )
}
