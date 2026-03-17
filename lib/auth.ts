import { AuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import KakaoProvider from 'next-auth/providers/kakao'
import NaverProvider from 'next-auth/providers/naver'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

// ✅ Fix 1: anon key → service_role key
// anon key는 RLS 정책의 auth.uid()가 항상 null이라 모든 쿼리가 차단됨
// service_role key는 서버 사이드에서만 사용하며 RLS를 안전하게 우회
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!  // .env.local에 추가 필요 (Supabase → Settings → API)
)

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    KakaoProvider({
      clientId: process.env.KAKAO_CLIENT_ID!,
      clientSecret: process.env.KAKAO_CLIENT_SECRET!,
    }),
    NaverProvider({
      clientId: process.env.NAVER_CLIENT_ID!,
      clientSecret: process.env.NAVER_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: '이메일',
      credentials: {
        email: { label: '이메일', type: 'email' },
        password: { label: '비밀번호', type: 'password' },
        name: { label: '이름', type: 'text' },
        mode: { label: 'mode', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        if (credentials.mode === 'signup') {
          const hash = await bcrypt.hash(credentials.password, 10)
          const { data, error } = await supabase
            .from('users')
            .insert({ email: credentials.email, password_hash: hash, name: credentials.name ?? '' })
            .select().single()
          if (error) throw new Error('이미 사용 중인 이메일입니다.')
          return { id: data.id, email: data.email, name: data.name }
        } else {
          const { data } = await supabase
            .from('users').select('*').eq('email', credentials.email).single()
          if (!data) throw new Error('존재하지 않는 계정입니다.')
          const valid = await bcrypt.compare(credentials.password, data.password_hash)
          if (!valid) throw new Error('비밀번호가 올바르지 않습니다.')
          return { id: data.id, email: data.email, name: data.name }
        }
      },
    }),
  ],
  pages: { signIn: '/login', error: '/login' },
  callbacks: {
    // ✅ Fix 2: 소셜 로그인 시 users 테이블에 자동 동기화
    // 기존에는 소셜 로그인 후 DB에 유저 정보가 전혀 저장되지 않았음
    async signIn({ user, account }) {
      if (account?.provider !== 'credentials') {
        if (!user.email) return false
        const { error } = await supabase.from('users').upsert(
          {
            email: user.email,
            name: user.name ?? '',
            // 소셜 로그인은 password_hash 없이 저장
          },
          { onConflict: 'email', ignoreDuplicates: true }
        )
        if (error) {
          console.error('소셜 로그인 DB 동기화 오류:', error.message)
          return false
        }
      }
      return true
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as { id?: string }).id = token.sub
      }
      return session
    },
  },
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
}
