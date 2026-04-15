import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

const t = {
  ko: {
    product: '제품', model: '비즈니스 모델', pricing: '가격', market: '마켓플레이스',
    login: '로그인', logout: '로그아웃', cta: '무료로 시작하기', dashboard: '차팅 시작',
    notice: 'VerbalChart는 한국 의약품 광고 사전심의 전문매체로 운영됩니다.',
  },
  en: {
    product: 'Product', model: 'Our Model', pricing: 'Pricing', market: 'Marketplace',
    login: 'Log in', logout: 'Log out', cta: 'Get started free', dashboard: 'Start charting',
    notice: 'VerbalChart operates as an accredited medical advertising platform.',
  },
}

export default async function Navbar({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  const prefix = lang === 'en' ? '/en' : ''

  // 로그인 상태 확인
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isLoggedIn = !!user

  return (
    <>
      {/* Top bar */}
      <div className="vc-topbar">
        <div className="vc-topbar-left">
          <div className="vc-topbar-dot" />
          <span>{c.notice}</span>
        </div>
        <div className="vc-topbar-right">
          <a href="#">Investor Relations</a>
          <a href="#">Press</a>
          <Link href={lang === 'ko' ? '/en' : '/'} style={{ color: '#fff' }}>
            {lang === 'ko' ? 'English' : '한국어'}
          </Link>
        </div>
      </div>

      {/* Nav */}
      <nav className="vc-nav">
        <Link href={prefix + '/'} className="vc-logo">
          <div className="vc-logo-mark">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
              <rect x="2" y="7" width="2" height="6" rx="1" fill="#fff"/>
              <rect x="5" y="4" width="2" height="9" rx="1" fill="#fff"/>
              <rect x="8" y="2" width="2" height="11" rx="1" fill="#fff"/>
              <rect x="11" y="5" width="2" height="8" rx="1" fill="#fff"/>
            </svg>
          </div>
          <span className="vc-logo-text">VerbalChart</span>
        </Link>

        <ul className="vc-nav-links">
          <li><a href="#features">{c.product}</a></li>
          <li><Link href={prefix + '/model'}>{c.model}</Link></li>
          <li><Link href={prefix + '/pricing'}>{c.pricing}</Link></li>
          <li><Link href={prefix + '/marketplace'}>{c.market}</Link></li>
        </ul>

        <div className="vc-nav-actions">
          {isLoggedIn ? (
            <>
              {/* 로그인 상태: 차팅 시작 + 로그아웃 */}
              <Link href="/chart" className="vc-btn-primary">
                {c.dashboard} →
              </Link>
              <form action="/auth/signout" method="post">
                <button type="submit" className="vc-nav-login">
                  {c.logout}
                </button>
              </form>
            </>
          ) : (
            <>
              {/* 비로그인 상태: 로그인 + 무료 시작 */}
              <Link href="/login" className="vc-nav-login">{c.login}</Link>
              <Link href="/login" className="vc-btn-primary">{c.cta}</Link>
            </>
          )}
        </div>
      </nav>
    </>
  )
}
