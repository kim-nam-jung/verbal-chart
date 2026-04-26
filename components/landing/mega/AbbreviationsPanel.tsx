'use client'
import { useState, useEffect, useRef } from 'react'

interface Abbreviation {
  id: string
  abbreviation: string
  expansion: string
}

const DEFAULT_ABBREVIATIONS = [
  { abbreviation: 'c/o',  expansion: 'complaint of' },
  { abbreviation: 'f/u',  expansion: 'follow-up' },
  { abbreviation: 'Hx',   expansion: 'history' },
  { abbreviation: 'Tx',   expansion: 'treatment' },
  { abbreviation: 'Dx',   expansion: 'diagnosis' },
  { abbreviation: 'r/o',  expansion: 'rule out' },
  { abbreviation: 'prn',  expansion: 'as needed' },
  { abbreviation: 'bid',  expansion: 'twice daily' },
  { abbreviation: 'tid',  expansion: 'three times daily' },
  { abbreviation: 'qid',  expansion: 'four times daily' },
  { abbreviation: 'hs',   expansion: 'at bedtime' },
  { abbreviation: 'ac',   expansion: 'before meals' },
  { abbreviation: 'pc',   expansion: 'after meals' },
  { abbreviation: 'IV',   expansion: 'intravenous' },
  { abbreviation: 'IM',   expansion: 'intramuscular' },
  { abbreviation: 'PO',   expansion: 'by mouth' },
  { abbreviation: 'SOB',  expansion: 'shortness of breath' },
  { abbreviation: 'N/V',  expansion: 'nausea/vomiting' },
  { abbreviation: 'BP',   expansion: 'blood pressure' },
  { abbreviation: 'HR',   expansion: 'heart rate' },
]

export default function AbbreviationsPanel() {
  const [abbreviations, setAbbreviations] = useState<Abbreviation[]>([])
  const [globalApply, setGlobalApply] = useState(true)
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState({ abbreviation: '', expansion: '' })
  const [newEntry, setNewEntry] = useState<{ abbreviation: string; expansion: string } | null>(null)
  const [aiInput, setAiInput] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiMessage, setAiMessage] = useState('')

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    const [abbrRes, settingsRes] = await Promise.all([
      fetch('/api/abbreviations'),
      fetch('/api/abbreviations/settings'),
    ])
    const abbrData = await abbrRes.json()
    setAbbreviations(Array.isArray(abbrData) ? abbrData : [])
    if (settingsRes.ok) {
      const s = await settingsRes.json()
      setGlobalApply(s.global_apply ?? true)
    }
    setLoading(false)
  }

  async function toggleGlobal() {
    const next = !globalApply
    setGlobalApply(next)
    await fetch('/api/abbreviations/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ global_apply: next }),
    })
  }

  async function saveNew() {
    if (!newEntry?.abbreviation.trim() || !newEntry?.expansion.trim()) return
    await fetch('/api/abbreviations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEntry),
    })
    setNewEntry(null)
    await fetchData()
  }

  async function saveEdit(id: string) {
    await fetch(`/api/abbreviations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editDraft),
    })
    setEditingId(null)
    await fetchData()
  }

  async function deleteEntry(id: string) {
    await fetch(`/api/abbreviations/${id}`, { method: 'DELETE' })
    await fetchData()
  }

  async function sendAi() {
    if (!aiInput.trim()) return
    const msg = aiInput
    setAiInput('')
    setAiLoading(true)
    setAiMessage('')
    try {
      const res = await fetch('/api/abbreviations/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, current: abbreviations }),
      })
      const data = await res.json()
      if (data.message) setAiMessage(data.message)
      if (data.updated) await fetchData()
    } catch {
      setAiMessage('오류가 발생했습니다.')
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="vc-mega-inner" style={{ display: 'flex', flexDirection: 'column', height: 520 }}>
      {/* Global toggle */}
      <div style={{ padding: '12px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
        <span style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 500 }}>전체 프리셋에 약어 적용</span>
        <button
          onClick={toggleGlobal}
          style={{
            width: 40, height: 22, borderRadius: 11, padding: 0,
            background: globalApply ? 'var(--green)' : 'var(--border)',
            border: 'none', cursor: 'pointer', position: 'relative', transition: 'background .2s', flexShrink: 0,
          }}
        >
          <span style={{ position: 'absolute', top: 3, width: 16, height: 16, borderRadius: 8, background: '#fff', transition: 'left .2s', left: globalApply ? 21 : 3 }} />
        </button>
        <span style={{ fontSize: 12, color: 'var(--ink-4)' }}>{globalApply ? '켜짐' : '꺼짐'}</span>
      </div>

      {/* Two-column body */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
        {/* Default abbreviations */}
        <div style={{ width: '42%', borderRight: '1px solid var(--border)', overflowY: 'auto', padding: '14px 16px' }}>
          <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 10 }}>기본 제공 약어</div>
          {DEFAULT_ABBREVIATIONS.map(a => (
            <div key={a.abbreviation} style={{ display: 'flex', gap: 10, padding: '5px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--green)', width: 48, flexShrink: 0 }}>{a.abbreviation}</span>
              <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{a.expansion}</span>
            </div>
          ))}
        </div>

        {/* My abbreviations */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '.08em' }}>나의 약어</span>
            <button
              onClick={() => setNewEntry({ abbreviation: '', expansion: '' })}
              style={{ fontSize: 11, padding: '3px 9px', borderRadius: 4, background: 'var(--green-pale)', color: 'var(--green)', border: 'none', cursor: 'pointer' }}
            >+ 추가</button>
          </div>

          {newEntry && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, alignItems: 'center' }}>
              <input
                autoFocus
                value={newEntry.abbreviation}
                onChange={e => setNewEntry(d => ({ ...d!, abbreviation: e.target.value }))}
                placeholder="약어"
                style={{ width: 60, padding: '4px 8px', border: '1px solid var(--green)', borderRadius: 4, fontSize: 12, fontFamily: 'JetBrains Mono, monospace', outline: 'none' }}
              />
              <input
                value={newEntry.expansion}
                onChange={e => setNewEntry(d => ({ ...d!, expansion: e.target.value }))}
                placeholder="풀이"
                onKeyDown={e => e.key === 'Enter' && saveNew()}
                style={{ flex: 1, padding: '4px 8px', border: '1px solid var(--green)', borderRadius: 4, fontSize: 12, outline: 'none' }}
              />
              <button onClick={saveNew} style={{ padding: '4px 9px', borderRadius: 4, background: 'var(--green)', color: '#fff', border: 'none', fontSize: 11, cursor: 'pointer' }}>저장</button>
              <button onClick={() => setNewEntry(null)} style={{ padding: '4px 9px', borderRadius: 4, background: 'var(--border)', color: 'var(--ink-3)', border: 'none', fontSize: 11, cursor: 'pointer' }}>취소</button>
            </div>
          )}

          {loading ? (
            <div style={{ fontSize: 12, color: 'var(--ink-4)' }}>불러오는 중...</div>
          ) : abbreviations.length === 0 && !newEntry ? (
            <div style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 8 }}>약어를 추가하거나 아래 AI에게 요청해보세요</div>
          ) : (
            abbreviations.map(a => (
              <div key={a.id} style={{ display: 'flex', gap: 6, padding: '5px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
                {editingId === a.id ? (
                  <>
                    <input
                      autoFocus
                      value={editDraft.abbreviation}
                      onChange={e => setEditDraft(d => ({ ...d, abbreviation: e.target.value }))}
                      style={{ width: 60, padding: '3px 7px', border: '1px solid var(--green)', borderRadius: 4, fontSize: 12, fontFamily: 'JetBrains Mono, monospace', outline: 'none' }}
                    />
                    <input
                      value={editDraft.expansion}
                      onChange={e => setEditDraft(d => ({ ...d, expansion: e.target.value }))}
                      onKeyDown={e => e.key === 'Enter' && saveEdit(a.id)}
                      style={{ flex: 1, padding: '3px 7px', border: '1px solid var(--green)', borderRadius: 4, fontSize: 12, outline: 'none' }}
                    />
                    <button onClick={() => saveEdit(a.id)} style={{ padding: '3px 7px', borderRadius: 4, background: 'var(--green)', color: '#fff', border: 'none', fontSize: 11, cursor: 'pointer' }}>저장</button>
                    <button onClick={() => setEditingId(null)} style={{ padding: '3px 7px', borderRadius: 4, background: 'var(--border)', color: 'var(--ink-3)', border: 'none', fontSize: 11, cursor: 'pointer' }}>취소</button>
                  </>
                ) : (
                  <>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--green)', width: 60, flexShrink: 0 }}>{a.abbreviation}</span>
                    <span style={{ fontSize: 12, color: 'var(--ink-3)', flex: 1 }}>{a.expansion}</span>
                    <button
                      onClick={() => { setEditingId(a.id); setEditDraft({ abbreviation: a.abbreviation, expansion: a.expansion }) }}
                      style={{ padding: '2px 7px', borderRadius: 4, background: 'var(--green-pale)', color: 'var(--green)', border: 'none', fontSize: 10, cursor: 'pointer' }}
                    >수정</button>
                    <button
                      onClick={() => deleteEntry(a.id)}
                      style={{ padding: '2px 7px', borderRadius: 4, background: '#fee2e2', color: '#dc2626', border: 'none', fontSize: 10, cursor: 'pointer' }}
                    >삭제</button>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* AI chat */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '10px 16px', flexShrink: 0 }}>
        {aiMessage && (
          <div style={{ marginBottom: 8, fontSize: 12, color: 'var(--green)', background: 'var(--green-pale)', padding: '8px 12px', borderRadius: 6 }}>
            {aiMessage}
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <textarea
            value={aiInput}
            onChange={e => setAiInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAi() } }}
            placeholder="AI에게 약어를 추가/수정/삭제 요청하세요... (예: 'SOB는 shortness of breath로 추가해줘')"
            rows={2}
            style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 12, outline: 'none', resize: 'none', fontFamily: 'inherit', lineHeight: 1.5 }}
          />
          <button
            onClick={sendAi}
            disabled={aiLoading || !aiInput.trim()}
            style={{
              padding: '8px 16px', borderRadius: 6, border: 'none',
              background: aiLoading || !aiInput.trim() ? 'var(--border)' : 'var(--green)',
              color: aiLoading || !aiInput.trim() ? 'var(--ink-4)' : '#fff',
              fontSize: 12, cursor: aiLoading ? 'wait' : 'pointer', whiteSpace: 'nowrap', marginBottom: 2,
            }}
          >
            {aiLoading ? '처리 중...' : '전송'}
          </button>
        </div>
      </div>
    </div>
  )
}
