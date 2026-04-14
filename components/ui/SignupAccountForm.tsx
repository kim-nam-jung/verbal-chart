'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function SignupAccountForm({ country }: { country: string }) {
  const router = useRouter()
  const supabase = createClient()
  const isKR = country === 'KR'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, country, verified: true } },
    })

    if (error) {
      setError(error.message === 'User already registered'
        ? (isKR ? '이미 사용 중인 이메일입니다.' : 'Email already registered.')
        : error.message)
    } else {
      alert(isKR
        ? '가입 확인 이메일을 발송했습니다. 이메일을 확인해 주세요.'
        : 'A confirmation email has been sent. Please check your inbox.')
      router.push('/login')
    }
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-6">
        {isKR ? '계정 정보 입력' : 'Create Your Account'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          required type="text"
          placeholder={isKR ? '이름 (예: 홍길동)' : 'Full name (e.g. Dr. Jane Smith)'}
          value={name} onChange={e => setName(e.target.value)}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <input
          required type="email"
          placeholder={isKR ? '이메일' : 'Email'}
          value={email} onChange={e => setEmail(e.target.value)}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <input
          required type="password" minLength={8}
          placeholder={isKR ? '비밀번호 (8자 이상)' : 'Password (min. 8 characters)'}
          value={password} onChange={e => setPassword(e.target.value)}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />

        {error && <p className="text-red-500 text-xs px-1">{error}</p>}

        <button
          type="submit" disabled={loading}
          className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-800 transition-colors disabled:opacity-60"
        >
          {loading
            ? (isKR ? '처리 중...' : 'Processing...')
            : (isKR ? '가입 완료' : 'Create Account')}
        </button>
      </form>

      <p className="text-xs text-gray-400 text-center mt-4">
        {isKR
          ? '가입 시 개인정보 처리방침에 동의하는 것으로 간주됩니다.'
          : 'By signing up, you agree to our Privacy Policy.'}
      </p>
    </div>
  )
}
