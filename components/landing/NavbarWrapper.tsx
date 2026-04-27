'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import PresetsPanel from './mega/PresetsPanel'
import AbbreviationsPanel from './mega/AbbreviationsPanel'

type Panel = 'presets' | 'abbreviations' | null

const t = {
  ko: {
    product: '제품', pricing: '가격', market: '마켓플레이스',
    login: '로그인', logout: '로그아웃', cta: '무료로 시작하기', dashboard: '차팅 시작',
    presets: '내 프리셋', abbreviations: '나의 약어',
    notice: 'VerbalChart는 한국 의약품 광고 사전심의 전문매체로 운영됩니다.',
  },
  en: {
    product: 'Product', pricing: 'Pricing', market: 'Marketplace',
    login: 'Log in', logout: 'Log out', cta: 'Get started free', dashboard: 'Start charting',
    presets: 'My Presets', abbreviations: 'My Abbreviations',
    notice: 'VerbalChart operates as an accredited medical advertising platform.',
  },
}

export default function NavbarWrapper({ isLoggedIn, lang = 'ko' }: { isLoggedIn: boolean; lang?: 'ko' | 'en' }) {
  const c = t[lang]
  const prefix = lang === 'en' ? '/en' : ''
  const [activePanel, setActivePanel] = useState<Panel>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)

  const toggle = (panel: Exclude<Panel, null>) =>
    setActivePanel(prev => (prev === panel ? null : panel))

  // Close panel on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setActivePanel(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    // Sticky wrapper: topbar + nav + panel all stick together
    <div ref={wrapperRef} style={{ position: 'sticky', top: 0, zIndex: 100 }}>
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

      {/* Nav — position: relative so it doesn't re-sticky inside the wrapper */}
      <nav className="vc-nav" style={{ position: 'relative', top: 'unset' }}>
        <Link href={prefix + '/'} className="vc-logo">
          <div className="vc-logo-mark">
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
              <rect x="2" y="7" width="2" height="6" rx="1" fill="#fff" />
              <rect x="5" y="4" width="2" height="9" rx="1" fill="#fff" />
              <rect x="8" y="2" width="2" height="11" rx="1" fill="#fff" />
              <rect x="11" y="5" width="2" height="8" rx="1" fill="#fff" />
            </svg>
          </div>
          <span className="vc-logo-text">VerbalChart</span>
        </Link>

        <ul className="vc-nav-links">
          <li><a href="#features">{c.product}</a></li>
          <li><Link href={prefix + '/pricing'}>{c.pricing}</Link></li>
          <li><Link href={prefix + '/marketplace'}>{c.market}</Link></li>
          {isLoggedIn && (
            <>
              <li>
                <button
                  onClick={() => toggle('presets')}
                  className={`vc-nav-mega-btn${activePanel === 'presets' ? ' active' : ''}`}
                >
                  {c.presets}
                  <svg className={`vc-nav-chevron${activePanel === 'presets' ? ' open' : ''}`} viewBox="0 0 12 12" fill="none">
                    <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </li>
              <li>
                <button
                  onClick={() => toggle('abbreviations')}
                  className={`vc-nav-mega-btn${activePanel === 'abbreviations' ? ' active' : ''}`}
                >
                  {c.abbreviations}
                  <svg className={`vc-nav-chevron${activePanel === 'abbreviations' ? ' open' : ''}`} viewBox="0 0 12 12" fill="none">
                    <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </li>
            </>
          )}
        </ul>

        <div className="vc-nav-actions">
          {isLoggedIn ? (
            <>
              <Link href="/chart" className="vc-btn-primary">{c.dashboard} →</Link>
              <form action="/auth/signout" method="post">
                <button type="submit" className="vc-nav-login">{c.logout}</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="vc-nav-login">{c.login}</Link>
              <Link href="/login" className="vc-btn-primary">{c.cta}</Link>
            </>
          )}
        </div>
      </nav>

      {/* Panel — sibling of nav, rendered in normal flow below it */}
      {activePanel && (
        <div className="vc-nav-panel animate-fadeIn">
          {activePanel === 'presets' ? <PresetsPanel /> : <AbbreviationsPanel />}
        </div>
      )}
    </div>
  )
}
