'use client'
import { useState, useCallback } from 'react'
import type { SoapNote } from '@/types'

interface Checklist {
  missing_history: string[]
  missing_exam: string[]
  missing_tests: string[]
  drug_concerns: string[]
}

interface Props {
  soap: SoapNote
  isUpdated: boolean
  isRecording: boolean
  checklist?: Checklist
}

// ─── 법적 키워드 하이라이트 ────────────────────────────────────────────────────

const LEGAL_KEYWORDS = ['동의함', '충분히 설명함', '부작용 설명', '합병증 설명', '이해함', '서명함', '고지함']

function highlightLegal(text: string) {
  if (!text) return <span className="text-gray-300 text-sm">—</span>
  let result = text
  LEGAL_KEYWORDS.forEach(kw => {
    result = result.replace(new RegExp(kw, 'g'), `<mark class="legal-highlight">${kw}</mark>`)
  })
  return (
    <span
      className="text-sm leading-relaxed text-gray-800 animate-fadeIn"
      dangerouslySetInnerHTML={{ __html: result }}
    />
  )
}

// ─── SOAP 섹션 메타 ───────────────────────────────────────────────────────────

const SOAP_LABELS = [
  { key: 'subjective', label: 'S', full: 'Subjective', color: 'bg-indigo-500', light: 'bg-indigo-50 border-indigo-100' },
  { key: 'objective',  label: 'O', full: 'Objective',  color: 'bg-cyan-600',   light: 'bg-cyan-50 border-cyan-100' },
  { key: 'assessment', label: 'A', full: 'Assessment', color: 'bg-violet-500', light: 'bg-violet-50 border-violet-100' },
  { key: 'plan',       label: 'P', full: 'Plan',       color: 'bg-teal-600',   light: 'bg-teal-50 border-teal-100' },
] as const

// ─── 클립보드 유틸 ────────────────────────────────────────────────────────────

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.cssText = 'position:fixed;opacity:0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      return true
    } catch {
      return false
    }
  }
}

// ─── 토스트 훅 ────────────────────────────────────────────────────────────────

let toastId = 0

interface Toast { id: number; message: string }

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const show = useCallback((message: string) => {
    const id = ++toastId
    setToasts(prev => [...prev, { id, message }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500)
  }, [])
  return { toasts, show }
}

// ─── 메인 컴포넌트 ────────────────────────────────────────────────────────────

const CHECKLIST_META = [
  { key: 'missing_history' as const, icon: '📋', label: '문진 누락' },
  { key: 'missing_exam'    as const, icon: '🩺', label: '진찰 누락' },
  { key: 'missing_tests'  as const, icon: '🔬', label: '검사 누락' },
  { key: 'drug_concerns'  as const, icon: '💊', label: '처방 재검토' },
]

export default function SoapPanel({ soap, isUpdated, isRecording, checklist }: Props) {
  const [copiedAll, setCopiedAll] = useState(false)
  const [copiedSection, setCopiedSection] = useState<string | null>(null)
  const { toasts, show: showToast } = useToast()

  // 전체 복사: "[S] ...\n\n[O] ...\n\n[A] ...\n\n[P] ..."
  const copySoap = useCallback(async () => {
    const text = SOAP_LABELS
      .map(l => `[${l.label}] ${soap[l.key as keyof SoapNote] || ''}`)
      .join('\n\n')
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopiedAll(true)
      showToast('SOAP 전체가 복사되었습니다')
      setTimeout(() => setCopiedAll(false), 2000)
    }
  }, [soap, showToast])

  // 섹션 복사: "S> ..."
  const copySection = useCallback(async (key: string, label: string) => {
    const text = soap[key as keyof SoapNote]
    if (!text) return
    const ok = await copyToClipboard(`[${label}] ${text}`)
    if (ok) {
      setCopiedSection(key)
      showToast(`[${label}] 복사되었습니다`)
      setTimeout(() => setCopiedSection(null), 2000)
    }
  }, [soap, showToast])

  return (
    <>
      <div className={`h-full bg-white rounded-xl border flex flex-col overflow-hidden transition-all duration-500 ${
        isUpdated ? 'border-blue-300 shadow-md shadow-blue-100' : 'border-gray-100'
      }`}>

        {/* 헤더 */}
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">SOAP 노트</span>
            {isUpdated && (
              <span className="flex items-center gap-1 text-xs text-blue-500 animate-fadeIn">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                업데이트됨
              </span>
            )}
          </div>
          <button
            onClick={copySoap}
            className="text-xs px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors font-medium"
          >
            {copiedAll ? '✅ 복사됨' : '📋 전체 복사'}
          </button>
        </div>

        {/* SOAP 섹션들 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!isRecording && !soap.subjective && (
            <div className="text-center mt-12 text-gray-300">
              <p className="text-4xl mb-3">📋</p>
              <p className="text-sm">진료가 시작되면<br />SOAP 노트가 자동으로 작성됩니다</p>
            </div>
          )}

          {SOAP_LABELS.map(({ key, label, full, color, light }) => (
            <div
              key={key}
              className={`rounded-xl border p-3.5 ${light} transition-all duration-300 group`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-lg ${color} text-white text-xs font-bold flex items-center justify-center`}>
                    {label}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">{full}</span>
                </div>
                {soap[key as keyof SoapNote] && (
                  <button
                    onClick={() => copySection(key, label)}
                    className="text-xs px-2 py-0.5 bg-white border border-gray-200 rounded-lg text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    {copiedSection === key ? '✅' : '복사'}
                  </button>
                )}
              </div>
              <div className="pl-8 min-h-[1.5rem]">
                {highlightLegal(soap[key as keyof SoapNote])}
              </div>
            </div>
          ))}

          {/* 체크리스트 */}
          {checklist && CHECKLIST_META.some(m => checklist[m.key]?.length > 0) && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-amber-200">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">⚠️</span>
                  <span className="text-xs font-semibold text-amber-800">점검 필요 사항</span>
                </div>
                <span className="text-xs text-amber-500">복사 제외</span>
              </div>
              <div className="p-3.5 space-y-2">
                {CHECKLIST_META.map(({ key, icon, label }) => {
                  const items = checklist[key]
                  if (!items?.length) return null
                  return (
                    <div key={key} className="flex flex-wrap gap-x-2 gap-y-1 items-baseline">
                      <span className="text-xs">{icon}</span>
                      <span className="text-xs font-semibold text-amber-700 shrink-0">{label}</span>
                      {items.map((item, i) => (
                        <span key={i} className="text-xs px-2 py-0.5 bg-amber-100 border border-amber-200 text-amber-800 rounded-md">
                          {item}
                        </span>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 토스트 */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2 z-50 pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className="px-4 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium rounded-xl shadow-md animate-fadeIn"
          >
            ✓ {t.message}
          </div>
        ))}
      </div>
    </>
  )
}
