'use client'
import { useState, useEffect } from 'react'

interface Preset {
  id: string
  name: string
  template_text: string
  use_abbreviations: boolean
}

export default function PresetsPanel() {
  const [presets, setPresets] = useState<Preset[]>([])
  const [selected, setSelected] = useState<Preset | null>(null)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Partial<Preset>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  useEffect(() => { fetchPresets() }, [])

  async function fetchPresets() {
    setLoading(true)
    const res = await fetch('/api/presets')
    const data = await res.json()
    setPresets(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  async function addPreset() {
    const res = await fetch('/api/presets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '새 프리셋', template_text: '', use_abbreviations: true }),
    })
    if (res.ok) {
      const data = await res.json()
      await fetchPresets()
      setSelected(data)
      setDraft({ ...data })
      setEditing(true)
    }
  }

  async function savePreset() {
    if (!selected) return
    setSaving(true)
    await fetch(`/api/presets/${selected.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    })
    await fetchPresets()
    setSelected({ ...selected, ...draft } as Preset)
    setEditing(false)
    setSaving(false)
  }

  async function deletePreset(id: string) {
    if (!confirm('이 프리셋을 삭제할까요?')) return
    await fetch(`/api/presets/${id}`, { method: 'DELETE' })
    if (selected?.id === id) setSelected(null)
    await fetchPresets()
  }

  const useAbbr = editing ? draft.use_abbreviations : selected?.use_abbreviations

  return (
    <div className="vc-mega-inner" style={{ display: 'flex', height: 520 }}>
      {/* Sidebar */}
      <div style={{ width: 220, borderRight: '1px solid var(--border)', overflowY: 'auto', flexShrink: 0 }}>
        <div style={{ padding: '14px 16px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '.08em' }}>프리셋</span>
          <button onClick={addPreset} className="vc-mega-add-btn">+ 새 프리셋</button>
        </div>

        {loading ? (
          <div style={{ padding: '20px 16px', fontSize: 12, color: 'var(--ink-4)' }}>불러오는 중...</div>
        ) : presets.length === 0 ? (
          <div style={{ padding: '20px 16px', fontSize: 12, color: 'var(--ink-4)' }}>프리셋이 없습니다</div>
        ) : (
          presets.map(p => (
            <div
              key={p.id}
              className={`vc-mega-preset-item${selected?.id === p.id ? ' active' : ''}`}
              onClick={() => { setSelected(p); setEditing(false) }}
              onMouseEnter={() => setHoveredId(p.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <span style={{ fontSize: 13, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--ink-2)' }}>{p.name}</span>
              {hoveredId === p.id && (
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button
                    onClick={e => { e.stopPropagation(); setSelected(p); setDraft({ ...p }); setEditing(true) }}
                    style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: 'var(--green-pale)', color: 'var(--green)', border: 'none', cursor: 'pointer' }}
                  >수정</button>
                  <button
                    onClick={e => { e.stopPropagation(); deletePreset(p.id) }}
                    style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: '#fee2e2', color: '#dc2626', border: 'none', cursor: 'pointer' }}
                  >삭제</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Detail */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {!selected ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8, color: 'var(--ink-4)', fontSize: 13 }}>
            <span style={{ fontSize: 24 }}>📋</span>
            왼쪽에서 프리셋을 선택하세요
          </div>
        ) : (
          <>
            <div style={{ padding: '20px 24px 0', flex: 1, overflowY: 'auto' }}>
              {/* Name */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '.08em', display: 'block', marginBottom: 6 }}>프리셋 이름</label>
                {editing ? (
                  <input
                    value={draft.name ?? ''}
                    onChange={e => setDraft(d => ({ ...d, name: e.target.value }))}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--green)', borderRadius: 6, fontSize: 14, outline: 'none', fontFamily: 'inherit', color: 'var(--ink)' }}
                  />
                ) : (
                  <div style={{ fontSize: 17, fontWeight: 500, color: 'var(--ink)' }}>{selected.name}</div>
                )}
              </div>

              {/* Template text */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '.08em', display: 'block', marginBottom: 6 }}>차팅 상용구</label>
                {editing ? (
                  <textarea
                    value={draft.template_text ?? ''}
                    onChange={e => setDraft(d => ({ ...d, template_text: e.target.value }))}
                    rows={10}
                    placeholder="차팅 시 AI에게 전달할 지시사항을 입력하세요..."
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--green)', borderRadius: 6, fontSize: 13, outline: 'none', resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6, color: 'var(--ink)' }}
                  />
                ) : (
                  <pre style={{ fontSize: 13, color: selected.template_text ? 'var(--ink-2)' : 'var(--ink-4)', lineHeight: 1.7, whiteSpace: 'pre-wrap', fontFamily: 'inherit', background: 'var(--green-pale)', padding: '12px 14px', borderRadius: 6, minHeight: 80 }}>
                    {selected.template_text || '내용 없음'}
                  </pre>
                )}
              </div>

              {/* Abbreviation toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>나의 약어 적용</span>
                <button
                  onClick={() => editing && setDraft(d => ({ ...d, use_abbreviations: !d.use_abbreviations }))}
                  style={{
                    width: 40, height: 22, borderRadius: 11, padding: 0,
                    background: useAbbr ? 'var(--green)' : 'var(--border)',
                    border: 'none', cursor: editing ? 'pointer' : 'default',
                    position: 'relative', transition: 'background .2s', flexShrink: 0,
                  }}
                >
                  <span style={{
                    position: 'absolute', top: 3, width: 16, height: 16, borderRadius: 8, background: '#fff',
                    transition: 'left .2s', left: useAbbr ? 21 : 3,
                  }} />
                </button>
                <span style={{ fontSize: 12, color: 'var(--ink-4)' }}>{useAbbr ? '켜짐' : '꺼짐'}</span>
              </div>
            </div>

            <div style={{ padding: '12px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: 8, flexShrink: 0 }}>
              {editing ? (
                <>
                  <button onClick={() => setEditing(false)} style={{ padding: '7px 16px', borderRadius: 6, border: '1px solid var(--border)', background: '#fff', color: 'var(--ink-3)', fontSize: 13, cursor: 'pointer' }}>취소</button>
                  <button onClick={savePreset} disabled={saving} style={{ padding: '7px 16px', borderRadius: 6, border: 'none', background: 'var(--green)', color: '#fff', fontSize: 13, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
                    {saving ? '저장 중...' : '저장'}
                  </button>
                </>
              ) : (
                <button onClick={() => { setDraft({ ...selected }); setEditing(true) }} style={{ padding: '7px 16px', borderRadius: 6, border: '1px solid var(--green)', background: 'var(--green-pale)', color: 'var(--green)', fontSize: 13, cursor: 'pointer' }}>수정</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
