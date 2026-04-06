'use client'
import { useState } from 'react'
import type { KcdCode, DurWarning } from '@/types'

interface Props {
  kcdCodes: KcdCode[]
  durWarnings: DurWarning[]
}

const severityConfig = {
  high:   { label: '금기', color: 'bg-red-100 text-red-700 border-red-200',    dot: 'bg-red-500' },
  medium: { label: '주의', color: 'bg-orange-100 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
  low:    { label: '참고', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', dot: 'bg-yellow-500' },
}

export default function DecisionPanel({ kcdCodes, durWarnings }: Props) {
  const [copiedItem, setCopiedItem] = useState<string | null>(null)

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedItem(id)
    setTimeout(() => setCopiedItem(null), 1500)
  }

  return (
    <div className="h-full flex flex-col gap-3">
      {/* KCD 상병 코드 */}
      <div className="flex-1 bg-white rounded-xl border border-gray-100 flex flex-col overflow-hidden min-h-0">
        <div className="px-4 py-3 border-b border-gray-100 shrink-0">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">KCD 상병 코드</span>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {kcdCodes.length === 0 ? (
            <p className="text-gray-300 text-xs text-center mt-6">진료 내용 분석 후<br />코드가 추천됩니다</p>
          ) : (
            kcdCodes.map((k) => (
              <div key={k.code} className="p-2.5 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-1.5 mb-1">
                  {/* 코드만 복사 */}
                  <button
                    onClick={() => copyText(k.code, `code-${k.code}`)}
                    className="text-blue-600 font-bold text-xs hover:bg-blue-100 px-1.5 py-0.5 rounded transition-colors"
                    title="코드 복사">
                    {copiedItem === `code-${k.code}` ? '✅' : k.code}
                  </button>
                  <span className="text-gray-300 text-xs">|</span>
                  <span className="text-xs text-gray-500 bg-white px-1.5 py-0.5 rounded border border-gray-100">
                    {Math.round(k.confidence * 100)}%
                  </span>
                </div>
                {/* 한글명만 복사 */}
                <button
                  onClick={() => copyText(k.name, `name-${k.code}`)}
                  className="text-xs text-gray-700 leading-snug text-left w-full hover:text-blue-600 hover:bg-blue-50 px-1 py-0.5 rounded transition-colors"
                  title="한글명 복사">
                  {copiedItem === `name-${k.code}` ? '✅ 복사됨' : k.name}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* DUR 약물 경고 */}
      <div className="flex-1 bg-white rounded-xl border border-gray-100 flex flex-col overflow-hidden min-h-0">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">DUR 약물 경고</span>
          {durWarnings.some(w => w.severity === 'high') && (
            <span className="flex items-center gap-1 text-xs text-red-600 font-semibold animate-pulse">
              ⚠️ 금기
            </span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {durWarnings.length === 0 ? (
            <p className="text-gray-300 text-xs text-center mt-6">감지된 약물 상호작용 없음</p>
          ) : (
            durWarnings.map((w, i) => {
              const cfg = severityConfig[w.severity]
              return (
                <div key={i} className={`p-2.5 rounded-lg border ${w.severity === 'high' ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50'} animate-fadeIn`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md border ${cfg.color}`}>
                      {cfg.label}
                    </span>
                    <span className="text-xs font-medium text-gray-700 truncate">{w.drug}</span>
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed pl-3">{w.warning}</p>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
