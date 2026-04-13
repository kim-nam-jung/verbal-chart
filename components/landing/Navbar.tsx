import Link from 'next/link'

const t = {
  ko: { product: '제품', model: '비즈니스 모델', security: '보안', pricing: '가격', market: '마켓플레이스', login: '로그인', cta: '무료로 시작하기', notice: 'VerbalChart는 한국 의약품 광고 사전심의 전문매체로 운영됩니다.' },
  en: { product: 'Product', model: 'Our Model', security: 'Security', pricing: 'Pricing', market: 'Marketplace', login: 'Log in', cta: 'Get started free', notice: 'VerbalChart operates as an accredited medical advertising platform.' },
}

export default function Navbar({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  const loginPath = '/login'
  const prefix = lang === 'en' ? '/en' : ''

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
          <li><a href="#model">{c.model}</a></li>
          <li><a href="#pricing">{c.pricing}</a></li>
          <li><a href="#marketplace">{c.market}</a></li>
        </ul>

        <div className="vc-nav-actions">
          <Link href={loginPath} className="vc-nav-login">{c.login}</Link>
          <Link href={loginPath} className="vc-btn-primary">{c.cta}</Link>
        </div>
      </nav>
    </>
  )
}
