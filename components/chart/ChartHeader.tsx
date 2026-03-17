'use client'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Props {
  userName: string
  isRecording: boolean
  isProcessing: boolean
  onStart: () => void
  onStop: () => void
  onReset: () => void
  onCopyAll: () => void
}

export default function ChartHeader({ userName, isRecording, isProcessing, onStart, onStop, onReset, onCopyAll }: Props) {
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold text-blue-600">ChartMate</span>
        <span className="text-sm text-gray-500">{userName}</span>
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
