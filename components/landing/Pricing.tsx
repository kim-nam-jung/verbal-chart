import Link from 'next/link'

const t = {
  ko: {
    eyebrow: 'PRICING',
    title: '쓴 만큼만 내세요',
    sub: '구독 없이 시간을 충전해서 사용합니다. 잔여 시간은 무기한 유지됩니다.',
    plans: [
      {
        badge: '입문',
        name: '스타터',
        price: '₩6,000',
        unit: '/ 10시간',
        desc: '처음 시작하는 분들께. 시간당 ₩600.',
        features: ['10시간 충전', '무기한 잔여 시간', 'SOAP + KCD 생성', 'EMR 복사 버튼', '기본 템플릿 제공'],
        cta: '지금 시작하기',
        featured: false,
      },
      {
        badge: '인기',
        name: '클리닉',
        price: '₩25,000',
        unit: '/ 50시간',
        desc: '가장 많이 선택합니다. 시간당 ₩500.',
        features: ['50시간 충전 (17% 할인)', '무기한 잔여 시간', 'SOAP + KCD 생성', 'DUR 약물 경보', '전문과 템플릿 이용', '마켓플레이스 접근'],
        cta: '지금 시작하기',
        featured: true,
      },
      {
        badge: '대량',
        name: '엔터프라이즈',
        price: '문의',
        unit: '',
        desc: '병원·의원 단위 도입 및 맞춤 계약.',
        features: ['무제한 사용', '전용 SOAP 프롬프트 커스터마이징', 'EMR 직접 연동 지원', '관리자 대시보드', '우선 기술 지원', '데이터 처리 계약(DPA)'],
        cta: '도입 문의',
        featured: false,
      },
    ],
  },
  en: {
    eyebrow: 'PRICING',
    title: 'Pay only for what you use',
    sub: 'No subscription. Top up credits and use them whenever. Credits never expire.',
    plans: [
      {
        badge: 'Starter',
        name: 'Starter',
        price: '$5',
        unit: '/ 10 hours',
        desc: 'Perfect for getting started. $0.50 per hour.',
        features: ['10 hours of transcription', 'Credits never expire', 'SOAP + diagnosis codes', 'EMR copy button', 'Starter templates'],
        cta: 'Get started',
        featured: false,
      },
      {
        badge: 'Popular',
        name: 'Clinic',
        price: '$20',
        unit: '/ 50 hours',
        desc: 'The most popular choice. $0.40 per hour.',
        features: ['50 hours (20% saving)', 'Credits never expire', 'SOAP + diagnosis codes', 'Drug interaction alerts', 'Specialty templates', 'Marketplace access'],
        cta: 'Get started',
        featured: true,
      },
      {
        badge: 'Volume',
        name: 'Enterprise',
        price: 'Contact us',
        unit: '',
        desc: 'For clinics, hospitals, and group practices.',
        features: ['Unlimited usage', 'Custom SOAP prompt tuning', 'Direct EMR integration', 'Admin dashboard', 'Priority support', 'Data Processing Agreement'],
        cta: 'Contact sales',
        featured: false,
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
        <h2 className="vc-model-title vc-fade vc-delay-1" style={{ color: 'var(--ink)' }}>{c.title}</h2>
        <p style={{ color: 'var(--ink-3)', fontSize: '16px', marginTop: '8px' }} className="vc-fade vc-delay-1">{c.sub}</p>
        <div className="vc-pricing-grid">
          {c.plans.map(plan => (
            <div key={plan.name} className={`vc-plan vc-fade vc-delay-2${plan.featured ? ' featured' : ''}`}>
              <div className="vc-plan-badge">{plan.badge}</div>
              <div className="vc-plan-name">{plan.name}</div>
              <div className="vc-plan-price">{plan.price}<span>{plan.unit}</span></div>
              <div className="vc-plan-desc">{plan.desc}</div>
              <ul className="vc-plan-features">
                {plan.features.map(f => <li key={f}>{f}</li>)}
              </ul>
              <Link href={plan.name === 'Enterprise' || plan.name === '엔터프라이즈' ? '#contact' : '/login'} className="vc-plan-cta">
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
