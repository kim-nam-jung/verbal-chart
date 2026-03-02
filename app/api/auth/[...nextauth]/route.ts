import NextAuth, { AuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import KakaoProvider from 'next-auth/providers/kakao'
import NaverProvider from 'next-auth/providers/naver'
import CredentialsProvider from 'next-auth/providers/credentials'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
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
        mode: { label: 'mode', type: 'text' }, // 'login' | 'signup'
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        if (credentials.mode === 'signup') {
          // 회원가입
          const hash = await bcrypt.hash(credentials.password, 10)
          const { data, error } = await supabase
            .from('users')
            .insert({ email: credentials.email, password_hash: hash, name: credentials.name ?? '' })
            .select()
            .single()
          if (error) throw new Error('이미 사용 중인 이메일입니다.')
          return { id: data.id, email: data.email, name: data.name }
        } else {
          // 로그인
          const { data } = await supabase
            .from('users')
            .select('*')
            .eq('email', credentials.email)
            .single()
          if (!data) throw new Error('존재하지 않는 계정입니다.')
          const valid = await bcrypt.compare(credentials.password, data.password_hash)
          if (!valid) throw new Error('비밀번호가 올바르지 않습니다.')
          return { id: data.id, email: data.email, name: data.name }
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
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

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
