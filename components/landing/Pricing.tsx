import Link from 'next/link'

const CheckIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="1,4 3,6 7,2"/>
  </svg>
)

const t = {
  ko: {
    plans: [
      {
        tag: 'FREE WITH ADS',
        name: '기본 사용',
        desc: '의약 정보 광고를 보는 대신 모든 기능을 무료로 사용합니다. 전공의·체험 사용자에게 추천.',
        price: '₩0',
        unit: '/ 월 · 광고 포함',
        features: [
          'SOAP 노트 자동 생성',
          'KCD 코드 자동 매핑',
          'DUR 약물 경고',
          '30초 광고 시청 → 10분 크레딧',
          '진료과목 기반 광고 노출',
        ],
        cta: '무료로 시작하기',
        href: '/login',
        featured: false,
        badge: null,
      },
      {
        tag: 'PAY-AS-YOU-GO',
        name: '종량제',
        desc: '사용한 만큼만 결제합니다. 광고 없이, 월 구독 없이. 충전한 시간은 무기한 유지.',
        price: '₩40',
        unit: '/ 분 · 음성 처리 기준',
        features: [
          '광고 완전 제거',
          '기본 사용 모든 기능',
          '월 구독 없음',
          '선충전 후사용 (₩2,400~)',
          '잔여 크레딧 무기한 유지',
        ],
        cta: '충전하고 시작하기',
        href: '/login',
        featured: false,
        badge: null,
      },
      {
        tag: 'PRO MEMBERSHIP',
        name: 'Pro',
        desc: '외래를 매일 보는 헤비 유저에게 추천. 월 25시간 이상 사용 시 종량제보다 저렴.',
        price: '₩59,000',
        unit: '/ 월 · 무제한 사용',
        features: [
          '광고 완전 제거',
          '무제한 사용',
          '기본·종량제 모든 기능',
          '우선 고객 지원',
          '신규 기능 우선 체험',
        ],
        cta: '월정액 시작하기',
        href: '/login',
        featured: true,
        badge: '헤비 유저 추천',
      },
      {
        tag: 'ENTERPRISE',
        name: '의원 라이선스',
        desc: '의원 단위 계약. 의사 + 스탭 전체가 함께 사용합니다.',
        price: '문의',
        unit: '의원 규모에 따라 협의',
        features: [
          '직원 계정 무제한',
          '커스텀 SOAP 템플릿',
          '전담 온보딩 지원',
          '세금계산서 발행',
        ],
        cta: '영업팀 문의하기',
        href: 'mailto:hello@verbalchart.com',
        featured: false,
        badge: null,
      },
    ],
  },
  en: {
    plans: [
      {
        tag: 'FREE WITH ADS',
        name: 'Free',
        desc: 'Use all features for free in exchange for seeing medical information ads. Great for residents and trial users.',
        price: '$0',
        unit: '/ month · with ads',
        features: [
          'Auto SOAP notes',
          'Diagnosis code mapping',
          'Drug interaction alerts',
          '30s ad → 10 min credit',
          'Specialty-targeted ads',
        ],
        cta: 'Start for free',
        href: '/login',
        featured: false,
        badge: null,
      },
      {
        tag: 'PAY-AS-YOU-GO',
        name: 'Pay-as-you-go',
        desc: 'Pay only for what you use. No ads, no monthly subscription. Credits never expire.',
        price: '$0.04',
        unit: '/ minute · voice processed',
        features: [
          'Ad-free experience',
          'All free features',
          'No monthly commitment',
          'Top up from $2.40',
          'Credits never expire',
        ],
        cta: 'Top up and start',
        href: '/login',
        featured: false,
        badge: null,
      },
      {
        tag: 'PRO MEMBERSHIP',
        name: 'Pro',
        desc: 'Best for heavy users seeing patients daily. Cheaper than pay-as-you-go over 25 hrs/month.',
        price: '$59',
        unit: '/ month · unlimited',
        features: [
          'Ad-free experience',
          'Unlimited usage',
          'All features included',
          'Priority support',
          'Early access to new features',
        ],
        cta: 'Start Pro',
        href: '/login',
        featured: true,
        badge: 'Best for heavy users',
      },
      {
        tag: 'ENTERPRISE',
        name: 'Clinic licence',
        desc: 'Clinic-wide contract for physicians and staff.',
        price: 'Contact',
        unit: 'Priced by clinic size',
        features: [
          'Unlimited staff accounts',
          'Custom SOAP templates',
          'Dedicated onboarding',
          'Invoice billing',
        ],
        cta: 'Contact sales',
        href: 'mailto:hello@verbalchart.com',
        featured: false,
        badge: null,
      },
    ],
  },
}

export default function Pricing({ lang = 'ko', hideTitle = false }: { lang?: 'ko' | 'en', hideTitle?: boolean }) {
  const c = t[lang]
  return (
    <section className="vc-pricing" id="pricing" style={hideTitle ? { paddingTop: '32px' } : {}}>
      <div className="vc-pricing-inner">
        <div className="vc-pricing-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
          {c.plans.map(plan => (
            <div key={plan.name} className={`vc-plan vc-fade vc-delay-2${plan.featured ? ' featured' : ''}`}>
              {plan.badge && <div className="vc-plan-badge">{plan.badge}</div>}
              <div style={{ fontFamily: 'monospace', fontSize: '11px', color: plan.featured ? 'rgba(255,255,255,.6)' : 'var(--ink-4)', marginBottom: '8px' }}>{plan.tag}</div>
              <div className="vc-plan-name">{plan.name}</div>
              <div className="vc-plan-price">{plan.price}<span style={{ fontSize: '13px', fontWeight: 400 }}> {plan.unit}</span></div>
              <div className="vc-plan-desc">{plan.desc}</div>
              <ul className="vc-plan-features">
                {plan.features.map(f => (
                  <li key={f}>
                    <span style={{ color: plan.featured ? 'rgba(255,255,255,.7)' : 'var(--green)', marginRight: '6px' }}><CheckIcon /></span>
                    {f}
                  </li>
                ))}
              </ul>
              <a href={plan.href} className="vc-plan-cta">{plan.cta}</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
