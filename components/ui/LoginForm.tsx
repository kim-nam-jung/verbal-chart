'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginForm() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await signIn('credentials', {
      email, password, name, mode, redirect: false
    })
    setLoading(false)
    if (res?.error) setError(res.error)
    else router.push('/chart')
  }

  const handleSocial = (provider: string) => signIn(provider, { callbackUrl: '/chart' })

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
      {/* 탭 */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        {(['login','signup'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === m ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}>
            {m === 'login' ? '로그인' : '회원가입'}
          </button>
        ))}
      </div>

      {/* 소셜 로그인 */}
      <div className="space-y-3 mb-6">
        <button onClick={() => handleSocial('google')}
          className="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium">
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google로 계속하기
        </button>

        <button onClick={() => handleSocial('kakao')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:opacity-90 transition-opacity text-sm font-medium"
          style={{ backgroundColor: '#FEE500', color: '#191919' }}>
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#191919">
            <path d="M12 3C6.48 3 2 6.72 2 11.28c0 2.88 1.68 5.4 4.2 6.96l-.96 3.6 4.08-2.64c.84.12 1.8.24 2.76.24 5.52 0 10-3.72 10-8.28C22 6.72 17.52 3 12 3z"/>
          </svg>
          카카오로 계속하기
        </button>

        <button onClick={() => handleSocial('naver')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:opacity-90 transition-opacity text-sm font-medium text-white"
          style={{ backgroundColor: '#03C75A' }}>
          <span className="w-5 h-5 font-bold text-base flex items-center justify-center">N</span>
          네이버로 계속하기
        </button>
      </div>

      {/* 구분선 */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">또는 이메일로</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* 이메일 폼 */}
      <form onSubmit={handleEmail} className="space-y-3">
        {mode === 'signup' && (
          <input required type="text" placeholder="이름 (예: 홍길동 원장)"
            value={name} onChange={e => setName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        )}
        <input required type="email" placeholder="이메일"
          value={email} onChange={e => setEmail(e.target.value)}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
        <input required type="password" placeholder="비밀번호 (8자 이상)"
          value={password} onChange={e => setPassword(e.target.value)} minLength={8}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>

        {error && <p className="text-red-500 text-xs px-1">{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-60">
          {loading ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입'}
        </button>
      </form>

      <p className="text-xs text-gray-400 text-center mt-4">
        가입 시 개인정보 처리방침에 동의하는 것으로 간주됩니다.
      </p>
    </div>
  )
}
