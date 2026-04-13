'use client'
import { useState } from 'react'

const t = {
  ko: {
    eyebrow: '— 종량제 비용 계산기',
    sub: '슬라이더를 조정해 월 예상 비용을 확인하세요.',
    badgePatients: (n: number) => `일 ${n}명`,
    badgeMins: (n: number) => `${n}분 / 인`,
    freeName: '무료 플랜',
    freeTag: '광고 포함',
    freeFeats: ['모든 기능 사용 가능', 'SOAP 노트 하단 광고 노출'],
    payName: '종량제 플랜',
    payTag: '광고 없음',
    payFeats: ['광고 없는 UI', '사용한 만큼만 결제'],
    totalLabel: '월 예상 비용',
    slider1Label: '일평균 환자 수',
    slider2Label: '환자당 평균 녹음 시간',
    slider1Min: '10명', slider1Max: '100명',
    slider2Min: '1분', slider2Max: '15분',
    workDaysLabel: '월 근무일',
    totalMinsLabel: '월 총 녹음량',
    rateLabel: '분당 단가',
    workDaysVal: '20일',
    rateVal: '₩60',
  },
  en: {
    eyebrow: '— Pay-as-you-go calculator',
    sub: 'Adjust the sliders to estimate your monthly cost.',
    badgePatients: (n: number) => `${n} patients/day`,
    badgeMins: (n: number) => `${n} min/patient`,
    freeName: 'Free plan',
    freeTag: 'with ads',
    freeFeats: ['All features included', 'Ads shown below SOAP note'],
    payName: 'Pay-as-you-go',
    payTag: 'no ads',
    payFeats: ['Ad-free UI', 'Pay only for what you use'],
    totalLabel: 'Estimated monthly cost',
    slider1Label: 'Average daily patients',
    slider2Label: 'Average recording time per patient',
    slider1Min: '10', slider1Max: '100',
    slider2Min: '1 min', slider2Max: '15 min',
    workDaysLabel: 'Working days/month',
    totalMinsLabel: 'Total minutes/month',
    rateLabel: 'Rate per minute',
    workDaysVal: '20',
    rateVal: '$0.06',
  },
}

export default function PricingCalc({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const [patients, setPatients] = useState(30)
  const [mins, setMins] = useState(2)
  const c = t[lang]

  const perMin = lang === 'ko' ? 60 : 0.06
  const days = 20
  const totalMins = patients * mins * days
  const totalCost = totalMins * perMin
  const fmt = (n: number) =>
    lang === 'ko'
      ? '₩' + Math.round(n).toLocaleString()
      : '$' + n.toFixed(2)

  return (
    <div className="vc-fade" style={{ marginTop: '48px', background: 'var(--cream)', border: '1px solid var(--border)', borderRadius: '12px', padding: '36px 32px' }}>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: 'var(--green)', letterSpacing: '.1em', marginBottom: '8px' }}>
        {c.eyebrow}
      </div>
      <p style={{ fontSize: '14px', color: 'var(--ink-3)', marginBottom: '28px' }}>{c.sub}</p>

      {/* 배지 */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <span style={{ background: 'var(--ink)', color: '#fff', fontSize: '12px', padding: '4px 12px', borderRadius: '20px' }}>{c.badgePatients(patients)}</span>
        <span style={{ background: 'var(--green-pale)', color: 'var(--green)', fontSize: '12px', padding: '4px 12px', borderRadius: '20px' }}>{c.badgeMins(mins)}</span>
      </div>

      {/* 플랜 비교 카드 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '12px', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: '10px', padding: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: '4px' }}>
            {c.freeName} <span style={{ fontSize: '11px', background: 'var(--border)', padding: '2px 8px', borderRadius: '10px', fontWeight: 400 }}>{c.freeTag}</span>
          </div>
          <ul style={{ listStyle: 'none', fontSize: '12px', color: 'var(--ink-3)', margin: '8px 0 12px' }}>
            {c.freeFeats.map(f => <li key={f} style={{ marginBottom: '4px' }}>· {f}</li>)}
          </ul>
          <div style={{ fontSize: '24px', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>₩0 / $0</div>
        </div>

        {/* 화살표 */}
        <div style={{ color: 'var(--ink-4)', textAlign: 'center' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M17 3l4 4-4 4"/><path d="M3 7h18"/>
            <path d="M7 21l-4-4 4-4"/><path d="M21 17H3"/>
          </svg>
        </div>

        <div style={{ background: 'var(--green)', borderRadius: '10px', padding: '20px', color: '#fff' }}>
          <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: '4px' }}>
            {c.payName} <span style={{ fontSize: '11px', background: 'rgba(255,255,255,.2)', padding: '2px 8px', borderRadius: '10px', fontWeight: 400 }}>{c.payTag}</span>
          </div>
          <ul style={{ listStyle: 'none', fontSize: '12px', color: 'rgba(255,255,255,.75)', margin: '8px 0 12px' }}>
            {c.payFeats.map(f => <li key={f} style={{ marginBottom: '4px' }}>· {f}</li>)}
          </ul>
          <div style={{ fontSize: '24px', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>{fmt(totalCost)}</div>
        </div>
      </div>

      {/* 합계 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--green-pale)', borderRadius: '8px', padding: '14px 20px', marginBottom: '28px' }}>
        <span style={{ fontSize: '14px', color: 'var(--green)' }}>{c.totalLabel}</span>
        <span style={{ fontSize: '22px', fontFamily: 'EB Garamond, serif', color: 'var(--green)', fontWeight: 500 }}>{fmt(totalCost)}</span>
      </div>

      {/* 슬라이더 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={{ fontSize: '13px', color: 'var(--ink-3)' }}>{c.slider1Label}</label>
            <span style={{ fontSize: '13px', fontWeight: 500, background: 'var(--border)', padding: '2px 10px', borderRadius: '4px' }}>{patients}</span>
          </div>
          <input type="range" min={10} max={100} step={5} value={patients} onChange={e => setPatients(Number(e.target.value))} style={{ width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--ink-4)', marginTop: '4px' }}>
            <span>{c.slider1Min}</span><span>{c.slider1Max}</span>
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={{ fontSize: '13px', color: 'var(--ink-3)' }}>{c.slider2Label}</label>
            <span style={{ fontSize: '13px', fontWeight: 500, background: 'var(--border)', padding: '2px 10px', borderRadius: '4px' }}>{mins}</span>
          </div>
          <input type="range" min={1} max={15} step={1} value={mins} onChange={e => setMins(Number(e.target.value))} style={{ width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--ink-4)', marginTop: '4px' }}>
            <span>{c.slider2Min}</span><span>{c.slider2Max}</span>
          </div>
        </div>
      </div>

      {/* 메타 */}
      <div style={{ display: 'flex', gap: '24px', fontSize: '12px', color: 'var(--ink-4)', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
        <div><span>{c.workDaysLabel} </span><strong style={{ color: 'var(--ink)' }}>{c.workDaysVal}</strong></div>
        <div><span>{c.totalMinsLabel} </span><strong style={{ color: 'var(--ink)' }}>{totalMins.toLocaleString()}{lang === 'ko' ? '분' : ' min'}</strong></div>
        <div><span>{c.rateLabel} </span><strong style={{ color: 'var(--ink)' }}>{c.rateVal}</strong></div>
      </div>
    </div>
  )
}
