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
}

export default function ChartHeader({
  userName, isRecording, isProcessing,
  specialty, onSpecialtyChange,
  onStart, onStop, onReset, onCopyAll,
}: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentSpecialty = SPECIALTIES.find(s => s.id === specialty) ?? SPECIALTIES[0]

  // 외부 클릭 시 드롭다운 닫기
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
        <span className="text-lg font-bold text-blue-600">VerbalChart</span>
        <span className="text-sm text-gray-500">{userName}</span>

        {/* 전문과 드롭다운 */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen(prev => !prev)}
            disabled={isRecording}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors
              ${isRecording
                ? 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                : 'border-blue-100 bg-blue-50 text-blue-600 hover:bg-blue-100'
              }`}
          >
            {saving ? (
              <span className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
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
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  {sp.name}
                  {sp.id === specialty && <span className="text-blue-400">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {isProcessing && (
          <span className="flex items-center gap-1.5 text-xs text-blue-500">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse2" />
            AI 분석 중...
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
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
          <button onClick={onStart}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors">
            <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse2" />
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
