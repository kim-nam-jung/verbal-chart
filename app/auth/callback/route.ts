import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// Google OAuth 로그인 후 Supabase가 이 엔드포인트로 리다이렉트함
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}/chart`)
    }
  }

  // 오류 시 로그인 페이지로
  return NextResponse.redirect(`${origin}/login?error=oauth`)
}
