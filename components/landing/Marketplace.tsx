import Link from 'next/link'

const t = {
  ko: {
    eyebrow: 'MARKETPLACE',
    title: '전문의가 만든 템플릿으로\n더 빠르게',
    sub: '산부인과부터 정형외과까지, 현직 전문의가 실제 진료에서 쓰는 템플릿을 사고팔 수 있습니다.',
    cards: [
      { specialty: '산부인과', title: '초진 산전 진찰 SOAP', author: '김○○ 원장 · 서울', desc: '임신 초기 전반적 평가, 혈압·체중·부종 자동 기록 포함', downloads: '1,240', price: '₩5,000', free: false },
      { specialty: '내과', title: '고혈압 경과 관찰 노트', author: '박○○ 원장 · 부산', desc: '혈압 추이, 복약 순응도, 부작용 체크 자동화', downloads: '890', price: '무료', free: true },
      { specialty: '정형외과', title: '슬관절 수술 후 경과', author: '이○○ 원장 · 대구', desc: 'ROM 측정, 통증 VAS, 재활 진행도 섹션 포함', downloads: '430', price: '₩3,000', free: false },
    ],
    cta: '마켓플레이스 둘러보기 →',
  },
  en: {
    eyebrow: 'MARKETPLACE',
    title: 'Templates by specialists,\nfor specialists',
    sub: 'Buy and sell SOAP templates created by practising physicians. Earn revenue based on how often your templates are used.',
    cards: [
      { specialty: 'OB/GYN', title: 'Initial antenatal visit SOAP', author: 'Dr. K · Seoul', desc: 'First-trimester assessment with auto-recorded BP, weight, oedema', downloads: '1,240', price: '$4', free: false },
      { specialty: 'Internal Med.', title: 'Hypertension follow-up note', author: 'Dr. P · Busan', desc: 'BP trend, medication adherence, side-effect check automated', downloads: '890', price: 'Free', free: true },
      { specialty: 'Orthopaedics', title: 'Post-op knee joint progress', author: 'Dr. L · Daegu', desc: 'ROM measurement, pain VAS, rehabilitation progress sections', downloads: '430', price: '$2.50', free: false },
    ],
    cta: 'Browse marketplace →',
  },
}

export default function Marketplace({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  return (
    <section className="vc-marketplace" id="marketplace">
      <div className="vc-section-eyebrow vc-fade">{c.eyebrow}</div>
      <h2 className="vc-model-title vc-fade vc-delay-1" style={{ color: 'var(--ink)', whiteSpace: 'pre-line' }}>{c.title}</h2>
      <p style={{ color: 'var(--ink-3)', fontSize: '16px', marginTop: '8px' }} className="vc-fade vc-delay-1">{c.sub}</p>
      <div className="vc-mp-grid">
        {c.cards.map(card => (
          <div key={card.title} className="vc-mp-card vc-fade vc-delay-2">
            <div className="vc-mp-specialty">{card.specialty}</div>
            <div className="vc-mp-title">{card.title}</div>
            <div className="vc-mp-author">{card.author}</div>
            <div className="vc-mp-desc">{card.desc}</div>
            <div className="vc-mp-footer">
              <div className="vc-mp-stats">↓ {card.downloads}</div>
              <div className={`vc-mp-price${card.free ? ' free' : ''}`}>{card.price}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: '40px' }}>
        <Link href="/login" className="vc-btn-primary-lg" style={{ display: 'inline-block' }}>{c.cta}</Link>
      </div>
    </section>
  )
}
