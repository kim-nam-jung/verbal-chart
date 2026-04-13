import Link from 'next/link'

const ct = {
  ko: {
    title: '오늘부터 진료에만\n집중하세요.',
    sub: '지금 충전하고 첫 차트를 만들어보세요. 카드 등록 불필요.',
    btn: '지금 시작하기 →',
  },
  en: {
    title: 'Start focusing on\nyour patients today.',
    sub: 'Top up and generate your first note in minutes. No card registration required.',
    btn: 'Get started →',
  },
}

const ft = {
  ko: {
    desc: '한국 의료진을 위한 AI 음성 차팅 플랫폼.',
    cols: [
      { title: '제품', links: [{ label: '기능', href: '#features' }, { label: '가격', href: '#pricing' }, { label: '마켓플레이스', href: '#marketplace' }, { label: '보안', href: '#' }] },
      { title: '회사', links: [{ label: '비즈니스 모델', href: '#model' }, { label: '특허 정보', href: '#' }, { label: '채용', href: '#' }, { label: '문의', href: '#' }] },
      { title: '법적', links: [{ label: '이용약관', href: '#' }, { label: '개인정보처리방침', href: '#' }, { label: '의료광고 심의', href: '#' }] },
    ],
    copy: '© 2026 Raphae Inc. (라파에). 모든 권리 보유.',
    patent: '템플릿 마켓플레이스 BM 특허 출원 중',
  },
  en: {
    desc: 'AI voice charting platform for physicians.',
    cols: [
      { title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }, { label: 'Marketplace', href: '#marketplace' }, { label: 'Security', href: '#' }] },
      { title: 'Company', links: [{ label: 'Our model', href: '#model' }, { label: 'Patents', href: '#' }, { label: 'Careers', href: '#' }, { label: 'Contact', href: '#' }] },
      { title: 'Legal', links: [{ label: 'Terms of service', href: '#' }, { label: 'Privacy policy', href: '#' }, { label: 'Medical ad compliance', href: '#' }] },
    ],
    copy: '© 2026 Raphae Inc. All rights reserved.',
    patent: 'Template marketplace BM patent pending',
  },
}

export function CTA({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = ct[lang]
  return (
    <section className="vc-cta">
      <h2 className="vc-cta-title vc-fade" style={{ whiteSpace: 'pre-line' }}>{c.title}</h2>
      <p className="vc-cta-sub vc-fade vc-delay-1">{c.sub}</p>
      <Link href="/login" className="vc-cta-btn vc-fade vc-delay-2">{c.btn}</Link>
    </section>
  )
}

export function Footer({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = ft[lang]
  return (
    <footer className="vc-footer">
      <div className="vc-footer-grid">
        <div>
          <div className="vc-footer-brand-name">VerbalChart</div>
          <div className="vc-footer-brand-desc">{c.desc}</div>
        </div>
        {c.cols.map(col => (
          <div key={col.title}>
            <div className="vc-footer-col-title">{col.title}</div>
            <ul className="vc-footer-links">
              {col.links.map(l => (
                <li key={l.label}><a href={l.href}>{l.label}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="vc-footer-bottom">
        <span>{c.copy}</span>
        <span style={{ color: 'var(--green-light)' }}>{c.patent}</span>
      </div>
    </footer>
  )
}
