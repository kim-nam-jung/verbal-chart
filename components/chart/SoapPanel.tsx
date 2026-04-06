'use client'
import { useState } from 'react'
import type { SoapNote } from '@/types'

interface Props {
  soap: SoapNote
  isUpdated: boolean
  isRecording: boolean
}

const LEGAL_KEYWORDS = ['동의함', '충분히 설명함', '부작용 설명', '합병증 설명', '이해함', '서명함', '고지함']

function highlightLegal(text: string) {
  if (!text) return <span className="text-gray-300 text-sm">—</span>
  let result = text
  LEGAL_KEYWORDS.forEach(kw => {
    result = result.replace(new RegExp(kw, 'g'), `<mark class="legal-highlight">${kw}</mark>`)
  })
  return <span className="text-sm leading-relaxed text-gray-800 animate-fadeIn" dangerouslySetInnerHTML={{ __html: result }} />
}

const SOAP_LABELS = [
  { key: 'subjective', label: 'S', full: 'Subjective', color: 'bg-blue-500', light: 'bg-blue-50 border-blue-100' },
  { key: 'objective',  label: 'O', full: 'Objective',  color: 'bg-green-500', light: 'bg-green-50 border-green-100' },
  { key: 'assessment', label: 'A', full: 'Assessment', color: 'bg-purple-500', light: 'bg-purple-50 border-purple-100' },
  { key: 'plan',       label: 'P', full: 'Plan',       color: 'bg-orange-500', light: 'bg-orange-50 border-orange-100' },
] as const

export default function SoapPanel({ soap, isUpdated, isRecording }: Props) {
  const [copied, setCopied] = useState(false)
  const [copiedSection, setCopiedSection] = useState<string | null>(null)

  const copySoap = () => {
    const text = SOAP_LABELS.map(l => `[${l.label}] ${soap[l.key]}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const copySection = (key: string, label: string) => {
    const text = soap[key as keyof SoapNote]
    if (!text) return
    navigator.clipboard.writeText(`[${label}] ${text}`)
    setCopiedSection(key)
    setTimeout(() => setCopiedSection(null), 1500)
  }

  return (
    <div className={`h-full bg-white rounded-xl border flex flex-col overflow-hidden transition-all duration-500 ${isUpdated ? 'border-blue-300 shadow-md shadow-blue-100' : 'border-gray-100'}`}>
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
        <button onClick={copySoap}
          className="text-xs px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors font-medium">
          {copied ? '✅ 복사됨' : '📋 복사'}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {!isRecording && !soap.subjective && (
          <div className="text-center mt-12 text-gray-300">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sm">진료가 시작되면<br />SOAP 노트가 자동으로 작성됩니다</p>
          </div>
        )}
        {SOAP_LABELS.map(({ key, label, full, color, light }) => (
          <div key={key} className={`rounded-xl border p-3.5 ${light} transition-all duration-300 group`}>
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
                  className="text-xs px-2 py-0.5 bg-white border border-gray-200 rounded-lg text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors opacity-0 group-hover:opacity-100">
                  {copiedSection === key ? '✅' : '복사'}
                </button>
              )}
            </div>
            <div className="pl-8 min-h-[1.5rem]">
              {highlightLegal(soap[key as keyof SoapNote])}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
