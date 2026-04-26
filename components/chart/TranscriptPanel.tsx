'use client'
import { useEffect, useRef } from 'react'

interface Props {
  transcript: string
  interimText: string
  isRecording: boolean
}

export default function TranscriptPanel({ transcript, interimText, isRecording }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const sentences = transcript.split(/(?<=[.!?。])\s+|(?<=\n)/).filter(Boolean)
  const lastIdx = sentences.length - 1

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript, interimText])

  return (
    <div className="h-full bg-white rounded-xl border border-gray-100 flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">실시간 전사</span>
        {isRecording && (
          <span className="flex items-center gap-1.5 text-xs text-red-500">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            녹음 중
          </span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
        {sentences.length === 0 && !isRecording && (
          <p className="text-gray-300 text-xs text-center mt-8">
            진료 시작 버튼을 누르면<br />대화가 여기에 나타납니다
          </p>
        )}
        {sentences.map((s, i) => (
          <p key={i}
            className={`text-sm leading-relaxed transition-all duration-300 ${
              i === lastIdx
                ? 'text-gray-700 bg-blue-50 rounded-md px-2 py-0.5 border-l-2 border-blue-400'
                : 'text-gray-400'
            }`}>
            {s}
          </p>
        ))}
        {interimText && (
          <p className="text-gray-400 text-sm italic animate-pulse2">{interimText}...</p>
        )}
        {isRecording && !transcript && (
          <p className="text-gray-300 text-xs animate-pulse2">듣고 있습니다...</p>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
