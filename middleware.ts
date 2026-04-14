import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PROTECTED_PATHS = ['/chart']

// 지원 국가 - 나머지는 'INTL'로 처리
// 일본 추가, 중국 제외
const SUPPORTED_COUNTRIES = ['KR', 'JP', 'US', 'NZ', 'AU']

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options as Parameters<typeof supabaseResponse.cookies.set>[2])
          )
        },
      },
    }
  )

  // ── Geo-IP 국가 감지 ──
  const country = request.headers.get('x-vercel-ip-country') ?? 'KR' // 로컬 개발 기본값 KR
  const detectedCountry = SUPPORTED_COUNTRIES.includes(country) ? country : 'INTL'

  // 쿠키에 없을 때만 세팅 (사용자가 직접 바꾼 경우 유지)
  const existingCountry = request.cookies.get('vc-country')?.value
  if (!existingCountry) {
    supabaseResponse.cookies.set('vc-country', detectedCountry, {
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30일
      sameSite: 'lax',
    })
  }

  // ── Auth 체크 ──
  const { data: { user } } = await supabase.auth.getUser()
  const { pathname } = request.nextUrl

  const isProtected = PROTECTED_PATHS.some(p => pathname.startsWith(p))
  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (pathname === '/login' && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/chart'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
