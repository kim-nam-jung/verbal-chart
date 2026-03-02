'use client'
import { useState } from 'react'

export default function Contact() {
  const [form, setForm] = useState({ name: '', hospital: '', email: '', message: '' })
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    setLoading(false); setDone(true)
  }

  return (
    <section id="contact" className="py-24 px-6 bg-white">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">데모 신청 / 문의</h2>
          <p className="text-gray-500">직접 사용해보시고 판단하세요. 무료로 제공됩니다.</p>
        </div>
        {done ? (
          <div className="text-center py-14 bg-blue-50 rounded-2xl">
            <p className="text-4xl mb-3">🎉</p>
            <p className="font-bold text-gray-900 text-lg mb-1">신청 완료!</p>
            <p className="text-gray-500 text-sm">빠른 시간 내에 연락드리겠습니다.</p>
          </div>
        ) : (
          <form onSubmit={submit} className="bg-gray-50 p-8 rounded-2xl border border-gray-100 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <input required placeholder="이름" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"/>
              <input required placeholder="병원명" value={form.hospital} onChange={e => setForm({...form, hospital: e.target.value})}
                className="px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"/>
            </div>
            <input required type="email" placeholder="이메일" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"/>
            <textarea rows={3} placeholder="문의 내용 (선택)" value={form.message} onChange={e => setForm({...form, message: e.target.value})}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white resize-none"/>
            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 text-white py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-60">
              {loading ? '전송 중...' : '데모 신청하기'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
