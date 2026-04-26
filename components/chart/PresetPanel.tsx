'use client'
import { useState, useEffect, useCallback } from 'react'

interface Preset {
  id: string
  name: string
  prompt_instructions: string
}

interface Props {
  transcript: string
  isRecording: boolean
}

// 임시 하드코딩 — 나중에 Supabase로 교체
const MOCK_PRESETS: Preset[] = [
  { id: '1', name: '질염 초진', prompt_instructions: '질염 초진 소견 중심으로 작성' },
  { id: '2', name: '산전진찰', prompt_instructions: '산전진찰 항목 중심으로 작성' },
  { id: '3', name: '자궁경부암 검진', prompt_instructions: '자궁경부암 검진 결과 중심으로 작성' },
]

export default function PresetPanel({ transcript, isRecording }: Props) {
  const [presets] = useState<Preset[]>(MOCK_PRESETS)
  const [activePreset, setActivePreset] = useState<Preset | null>(null)
  const [presetResult, setPresetResult] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const generatePresetChart = useCallback(async (preset: Preset, text: string) => {
    if (!text.trim()) return
    setIsGenerating(true)
    try {
      const res = await fetch('/api/soap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: text,
          specialty: preset.id,
          presetInstructions: preset.prompt_instructions,
        }),
      })
      const data = await res.json()
      if (data.soap) {
        const { subjective, objective, assessment, plan } = data.soap
        setPresetResult(`[S] ${subjective}\n\n[O] ${objective}\n\n[A] ${assessment}\n\n[P] ${plan}`)
      }
    } catch {
      setPresetResult('생성 중 오류가 발생했습니다.')
    } finally {
      setIsGenerating(false)
    }
  }, [])

  // 녹음 종료 후 transcript 바뀌면 자동 재생성
  useEffect(() => {
    if (!activePreset || !transcript.trim() || isRecording) return
    generatePresetChart(activePreset, transcript)
  }, [transcript, isRecording])

  const handlePresetClick = (preset: Preset) => {
    setActivePreset(preset)
    if (transcript.trim()) generatePresetChart(preset, transcript)
  }

  const copyResult = () => {
    if (!presetResult) return
    navigator.clipboard.writeText(presetResult)
  }

  return (
    <div className="h-full bg-white rounded-xl border border-gray-100 flex flex-col overflow-hidden">

      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Preset 차팅</span>
        {presetResult && (
          <button
            onClick={copyResult}
            className="text-xs px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors font-medium"
          >
            📋 복사
          </button>
        )}
      </div>

      {/* Preset 버튼들 */}
      <div className="px-3 py-2.5 border-b border-gray-100 flex flex-wrap gap-1.5 shrink-0">
        {presets.map(p => (
          <button
            key={p.id}
            onClick={() => handlePresetClick(p)}
            className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
              activePreset?.id === p.id
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white text-gray-500 border-gray-200 hover:border-emerald-400 hover:text-emerald-700'
            }`}
          >
            {p.name}
          </button>
        ))}
        <button className="text-xs px-2.5 py-1 rounded-full border border-dashed border-gray-300 text-gray-400 hover:border-emerald-400 hover:text-emerald-600 transition-all">
          + 추가
        </button>
      </div>

      {/* 결과 영역 */}
      <div className="flex-1 overflow-y-auto p-4">
        {!activePreset && (
          <p className="text-gray-300 text-xs text-center mt-8">
            preset을 선택하면<br />해당 양식으로 차팅됩니다
          </p>
        )}

        {activePreset && isGenerating && (
          <div className="flex items-center gap-2 text-xs text-gray-400 mt-6">
            <span className="w-3 h-3 border-2 border-gray-200 border-t-emerald-600 rounded-full animate-spin" />
            {activePreset.name} 양식으로 생성 중...
          </div>
        )}

        {activePreset && !isGenerating && presetResult && (
          <pre className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap font-sans">
            {presetResult}
          </pre>
        )}

        {activePreset && !isGenerating && !presetResult && (
          <p className="text-gray-300 text-xs text-center mt-8">
            진료를 시작하면<br />자동으로 생성됩니다
          </p>
        )}
      </div>

    </div>
  )
}
