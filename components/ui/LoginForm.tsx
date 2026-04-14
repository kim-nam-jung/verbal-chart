'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Country = 'KR' | 'JP' | 'US' | 'NZ' | 'AU' | 'INTL'

const COPY = {
  KR: {
    login: '로그인', signup: '회원가입', namePlaceholder: '이름 (예: 홍길동 원장)',
    emailPlaceholder: '이메일', passwordPlaceholder: '비밀번호 (8자 이상)',
    googleBtn: 'Google로 계속하기', orLabel: '또는 이메일로',
    submitLogin: '로그인', submitSignup: '회원가입', loading: '처리 중...',
    emailVerify: '가입 확인 이메일을 발송했습니다. 이메일을 확인해 주세요.',
    alreadyUsed: '이미 사용 중인 이메일입니다.',
    wrongCredential: '이메일 또는 비밀번호가 올바르지 않습니다.',
    terms: '가입 시 개인정보 처리방침에 동의하는 것으로 간주됩니다.',
    socialPending: '카카오·네이버 로그인은 준비 중입니다',
  },
  JP: {
    login: 'ログイン', signup: '新規登録', namePlaceholder: 'お名前 (例: 山田 太郎 先生)',
    emailPlaceholder: 'メールアドレス', passwordPlaceholder: 'パスワード (8文字以上)',
    googleBtn: 'Googleで続ける', orLabel: 'またはメールで',
    submitLogin: 'ログイン', submitSignup: '登録する', loading: '処理中...',
    emailVerify: '確認メールを送信しました。メールをご確認ください。',
    alreadyUsed: 'このメールアドレスはすでに登録されています。',
    wrongCredential: 'メールアドレスまたはパスワードが正しくありません。',
    terms: '登録することで、プライバシーポリシーに同意したものとみなされます。',
    socialPending: null,
  },
  EN: {
    login: 'Log In', signup: 'Sign Up', namePlaceholder: 'Full name (e.g. Dr. Jane Smith)',
    emailPlaceholder: 'Email', passwordPlaceholder: 'Password (min. 8 characters)',
    googleBtn: 'Continue with Google', orLabel: 'or continue with email',
    submitLogin: 'Log In', submitSignup: 'Create Account', loading: 'Processing...',
    emailVerify: 'A confirmation email has been sent. Please check your inbox.',
    alreadyUsed: 'This email is already registered.',
    wrongCredential: 'Incorrect email or password.',
    terms: 'By signing up, you agree to our Privacy Policy.',
    socialPending: null,
  },
}

function getCopy(country: Country) {
  if (country === 'KR') return COPY.KR
  if (country === 'JP') return COPY.JP
  return COPY.EN
}

export default function LoginForm({ country }: { country: Country }) {
  const router = useRouter()
  const supabase = createClient()
  const copy = getCopy(country)

  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    if (mode === 'signup') {
      const { error } = await supabase.auth.signUp({
        email, password,
        options: { data: { name, country } },
      })
      if (error) {
        setError(error.message === 'User already registered'
          ? copy.alreadyUsed : error.message)
      } else {
        alert(copy.emailVerify)
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError(copy.wrongCredential)
      } else {
        router.push('/chart')
        router.refresh()
      }
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
    if (error) setError(error.message)
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
      {/* 탭 */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        {(['login', 'signup'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all
              ${mode === m ? 'bg-white shadow text-green-700' : 'text-gray-500'}`}>
            {m === 'login' ? copy.login : copy.signup}
          </button>
        ))}
      </div>

      {/* 소셜 로그인 */}
      <div className="space-y-3 mb-6">
        <button onClick={handleGoogle}
          className="w-full flex items-center gap-3 px-4 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium">
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          {copy.googleBtn}
        </button>

        {/* KR 전용: 카카오/네이버 예정 안내 */}
        {copy.socialPending && (
          <p className="text-xs text-center text-gray-400">{copy.socialPending}</p>
        )}
      </div>

      {/* 구분선 */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">{copy.orLabel}</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* 이메일 폼 */}
      <form onSubmit={handleEmail} className="space-y-3">
        {mode === 'signup' && (
          <input required type="text" placeholder={copy.namePlaceholder}
            value={name} onChange={e => setName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"/>
        )}
        <input required type="email" placeholder={copy.emailPlaceholder}
          value={email} onChange={e => setEmail(e.target.value)}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"/>
        <input required type="password" placeholder={copy.passwordPlaceholder}
          value={password} onChange={e => setPassword(e.target.value)} minLength={8}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500"/>

        {error && <p className="text-red-500 text-xs px-1">{error}</p>}

        <button type="submit" disabled={loading}
          className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-800 transition-colors disabled:opacity-60">
          {loading ? copy.loading : mode === 'login' ? copy.submitLogin : copy.submitSignup}
        </button>
      </form>

      <p className="text-xs text-gray-400 text-center mt-4">{copy.terms}</p>
    </div>
  )
}
