import Link from 'next/link'
import PricingCalc from './PricingCalc'

const CheckIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="1,4 3,6 7,2"/>
  </svg>
)

const t = {
  ko: {
    eyebrow: '— PRICING',
    title: '단순하고 ',
    titleEm: '투명한',
    titleEnd: ' 가격',
    plans: [
      {
        tag: 'FREE WITH ADS',
        name: '기본 사용',
        desc: '의약 정보 광고를 보는 대신 모든 기능을 무료로 사용합니다.',
        price: '₩0',
        unit: '/ 월 · 광고 포함',
        features: ['SOAP 노트 자동 생성', 'KCD 코드 자동 매핑', 'DUR 약물 경고', '진료과목 기반 광고 노출'],
        cta: '무료로 시작하기',
        href: '/login',
        featured: false,
        badge: null,
      },
      {
        tag: 'PAY-AS-YOU-GO',
        name: '종량제',
        desc: '사용한 만큼만 결제합니다. 광고 없이, 월 구독 없이.',
        price: '₩60',
        unit: '/ 분 · 음성 처리 기준',
        features: ['광고 완전 제거', '기본 사용 모든 기능', '월 구독 없음', '선충전 후사용 (₩10,000~)'],
        cta: '충전하고 시작하기',
        href: '/login',
        featured: true,
        badge: '광고 없음 · 추천',
      },
      {
        tag: 'ENTERPRISE',
        name: '의원 라이선스',
        desc: '의원 단위 계약. 의사 + 스탭 전체가 함께 사용합니다.',
        price: '문의',
        unit: '의원 규모에 따라 협의',
        features: ['직원 계정 무제한', '커스텀 SOAP 템플릿', '전담 온보딩 지원', '세금계산서 발행'],
        cta: '영업팀 문의하기',
        href: 'mailto:hello@verbalchart.com',
        featured: false,
        badge: null,
      },
    ],
  },
  en: {
    eyebrow: '— PRICING',
    title: 'Simple, ',
    titleEm: 'transparent',
    titleEnd: ' pricing',
    plans: [
      {
        tag: 'FREE WITH ADS',
        name: 'Free',
        desc: 'Use all features for free in exchange for seeing medical information ads.',
        price: '$0',
        unit: '/ month · with ads',
        features: ['Auto SOAP notes', 'Diagnosis code mapping', 'Drug interaction alerts', 'Specialty-targeted ads'],
        cta: 'Start for free',
        href: '/login',
        featured: false,
        badge: null,
      },
      {
        tag: 'PAY-AS-YOU-GO',
        name: 'Pay-as-you-go',
        desc: 'Pay only for what you use. No ads, no monthly subscription.',
        price: '$0.06',
        unit: '/ minute · voice processed',
        features: ['Ad-free experience', 'All free features', 'No monthly commitment', 'Top up from $10'],
        cta: 'Top up and start',
        href: '/login',
        featured: true,
        badge: 'No ads · Recommended',
      },
      {
        tag: 'ENTERPRISE',
        name: 'Clinic licence',
        desc: 'Clinic-wide contract for physicians and staff.',
        price: 'Contact',
        unit: 'Priced by clinic size',
        features: ['Unlimited staff accounts', 'Custom SOAP templates', 'Dedicated onboarding', 'Invoice billing'],
        cta: 'Contact sales',
        href: 'mailto:hello@verbalchart.com',
        featured: false,
        badge: null,
      },
    ],
  },
}

export default function Pricing({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  return (
    <section className="vc-pricing" id="pricing">
      <div className="vc-pricing-inner">
        <div className="vc-section-eyebrow vc-fade">{c.eyebrow}</div>
        <h2 className="vc-model-title vc-fade vc-delay-1" style={{ color: 'var(--ink)' }}>
          {c.title}<em style={{ fontStyle: 'italic', color: 'var(--green)' }}>{c.titleEm}</em>{c.titleEnd}
        </h2>

        <div className="vc-pricing-grid">
          {c.plans.map(plan => (
            <div key={plan.name} className={`vc-plan vc-fade vc-delay-2${plan.featured ? ' featured' : ''}`}>
              {plan.badge && <div className="vc-plan-badge">{plan.badge}</div>}
              <div className="vc-plan-badge" style={{ background: 'transparent', color: plan.featured ? 'rgba(255,255,255,.6)' : 'var(--ink-4)', padding: '0 0 8px', fontSize: '11px', fontFamily: 'monospace' }}>
                {plan.tag}
              </div>
              <div className="vc-plan-name">{plan.name}</div>
              <div className="vc-plan-price">{plan.price}<span>{plan.unit ? ` ${plan.unit}` : ''}</span></div>
              <div className="vc-plan-desc">{plan.desc}</div>
              <ul className="vc-plan-features">
                {plan.features.map(f => (
                  <li key={f}>
                    <span style={{ color: plan.featured ? 'rgba(255,255,255,.7)' : 'var(--green)', marginRight: '6px' }}>
                      <CheckIcon />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <a href={plan.href} className="vc-plan-cta">{plan.cta}</a>
            </div>
          ))}
        </div>

        {/* 종량제 계산기 */}
        <PricingCalc lang={lang} />
      </div>
    </section>
  )
}
