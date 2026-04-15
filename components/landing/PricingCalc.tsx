'use client'
import { useState } from 'react'
import { PRICE_PER_MINUTE, PRO_MONTHLY_PRICE } from '@/lib/constants/pricing'

const t = {
  ko: {
    eyebrow: '— 종량제 비용 계산기',
    sub: '슬라이더를 조정해 월 예상 비용을 확인하세요.',
    badgePatients: (n: number) => `일 ${n}명`,
    badgeMins: (n: number) => `${n}분 / 인`,
    badgeDays: (n: number) => `월 ${n}일 근무`,
    freeName: '무료 플랜',
    freeTag: '광고 포함',
    freeFeats: ['모든 기능 사용 가능', '30초 광고 → 10분 크레딧'],
    payName: '종량제',
    payTag: '광고 없음',
    payFeats: ['광고 없는 UI', '사용한 만큼만 결제'],
    proName: 'Pro',
    proTag: '무제한',
    proFeats: ['광고 없음', '무제한 사용', '우선 지원'],
    totalLabel: '월 예상 비용',
    proSaveLabel: (saved: number) => saved > 0 ? `종량제 대비 ₩${saved.toLocaleString()} 절약` : '종량제가 더 유리',
    slider1Label: '일평균 환자 수',
    slider2Label: '환자당 평균 녹음 시간',
    slider3Label: '월 근무일',
    slider1Min: '10명', slider1Max: '100명',
    slider2Min: '1분', slider2Max: '15분',
    slider3Min: '5일', slider3Max: '30일',
    workDaysLabel: '월 근무일',
    totalMinsLabel: '월 총 녹음량',
    rateLabel: '분당 단가',
  },
  en: {
    eyebrow: '— Pay-as-you-go calculator',
    sub: 'Adjust the sliders to estimate your monthly cost.',
    badgePatients: (n: number) => `${n} patients/day`,
    badgeMins: (n: number) => `${n} min/patient`,
    badgeDays: (n: number) => `${n} days/month`,
    freeName: 'Free plan',
    freeTag: 'with ads',
    freeFeats: ['All features included', '30s ad → 10 min credit'],
    payName: 'Pay-as-you-go',
    payTag: 'no ads',
    payFeats: ['Ad-free UI', 'Pay only for what you use'],
    proName: 'Pro',
    proTag: 'unlimited',
    proFeats: ['No ads', 'Unlimited usage', 'Priority support'],
    totalLabel: 'Estimated monthly cost',
    proSaveLabel: (saved: number) => saved > 0 ? `Save $${(saved / 1300).toFixed(0)} vs pay-as-you-go` : 'Pay-as-you-go is cheaper',
    slider1Label: 'Average daily patients',
    slider2Label: 'Average recording time per patient',
    slider3Label: 'Working days per month',
    slider1Min: '10', slider1Max: '100',
    slider2Min: '1 min', slider2Max: '15 min',
    slider3Min: '5 days', slider3Max: '30 days',
    workDaysLabel: 'Working days/month',
    totalMinsLabel: 'Total minutes/month',
    rateLabel: 'Rate per minute',
  },
}

export default function PricingCalc({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const [patients, setPatients] = useState(30)
  const [mins, setMins] = useState(2)
  const [days, setDays] = useState(20)
  const c = t[lang]

  const perMin = PRICE_PER_MINUTE // lib/constants/pricing.ts에서 import (₩40)
  const proPrice = PRO_MONTHLY_PRICE // ₩59,000

  const totalMins = patients * mins * days
  const totalCost = totalMins * perMin
  const proSaving = totalCost - proPrice // 양수면 Pro가 유리

  const fmt = (n: number) =>
    lang === 'ko'
      ? '₩' + Math.round(n).toLocaleString()
      : '$' + (n / 1300).toFixed(2)

  const cardStyle = (featured: boolean): React.CSSProperties => ({
    background: featured ? 'var(--green)' : '#fff',
    border: `1px solid ${featured ? 'transparent' : 'var(--border)'}`,
    borderRadius: '10px',
    padding: '20px',
    color: featured ? '#fff' : 'inherit',
    position: 'relative',
  })

  return (
    <div className="vc-fade" style={{ marginTop: '48px', background: 'var(--cream)', border: '1px solid var(--border)', borderRadius: '12px', padding: '36px 32px' }}>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', color: 'var(--green)', letterSpacing: '.1em', marginBottom: '8px' }}>
        {c.eyebrow}
      </div>
      <p style={{ fontSize: '14px', color: 'var(--ink-3)', marginBottom: '28px' }}>{c.sub}</p>

      {/* 배지 */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <span style={{ background: 'var(--ink)', color: '#fff', fontSize: '12px', padding: '4px 12px', borderRadius: '20px' }}>{c.badgePatients(patients)}</span>
        <span style={{ background: 'var(--green-pale)', color: 'var(--green)', fontSize: '12px', padding: '4px 12px', borderRadius: '20px' }}>{c.badgeMins(mins)}</span>
        <span style={{ background: 'var(--green-pale)', color: 'var(--green)', fontSize: '12px', padding: '4px 12px', borderRadius: '20px' }}>{c.badgeDays(days)}</span>
      </div>

      {/* 플랜 비교 카드 3개 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '24px' }}>
        {/* 무료 */}
        <div style={cardStyle(false)}>
          <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: '4px' }}>
            {c.freeName}{' '}
            <span style={{ fontSize: '11px', background: 'var(--border)', padding: '2px 8px', borderRadius: '10px', fontWeight: 400 }}>{c.freeTag}</span>
          </div>
          <ul style={{ listStyle: 'none', fontSize: '12px', color: 'var(--ink-3)', margin: '8px 0 12px' }}>
            {c.freeFeats.map(f => <li key={f} style={{ marginBottom: '4px' }}>· {f}</li>)}
          </ul>
          <div style={{ fontSize: '24px', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>₩0</div>
        </div>

        {/* 종량제 */}
        <div style={cardStyle(proSaving <= 0)}>
          <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: '4px' }}>
            {c.payName}{' '}
            <span style={{ fontSize: '11px', background: proSaving <= 0 ? 'rgba(255,255,255,.2)' : 'var(--border)', padding: '2px 8px', borderRadius: '10px', fontWeight: 400 }}>{c.payTag}</span>
          </div>
          <ul style={{ listStyle: 'none', fontSize: '12px', color: proSaving <= 0 ? 'rgba(255,255,255,.75)' : 'var(--ink-3)', margin: '8px 0 12px' }}>
            {c.payFeats.map(f => <li key={f} style={{ marginBottom: '4px' }}>· {f}</li>)}
          </ul>
          <div style={{ fontSize: '24px', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>{fmt(totalCost)}</div>
        </div>

        {/* Pro */}
        <div style={{ ...cardStyle(proSaving > 0), position: 'relative' }}>
          {proSaving > 0 && (
            <div style={{ position: 'absolute', top: '-10px', right: '12px', background: '#f59e0b', color: '#fff', fontSize: '11px', padding: '2px 10px', borderRadius: '10px', fontWeight: 600 }}>
              {lang === 'ko' ? '지금 유리' : 'Better now'}
            </div>
          )}
          <div style={{ fontSize: '13px', fontWeight: 500, marginBottom: '4px' }}>
            {c.proName}{' '}
            <span style={{ fontSize: '11px', background: proSaving > 0 ? 'rgba(255,255,255,.2)' : 'var(--border)', padding: '2px 8px', borderRadius: '10px', fontWeight: 400 }}>{c.proTag}</span>
          </div>
          <ul style={{ listStyle: 'none', fontSize: '12px', color: proSaving > 0 ? 'rgba(255,255,255,.75)' : 'var(--ink-3)', margin: '8px 0 12px' }}>
            {c.proFeats.map(f => <li key={f} style={{ marginBottom: '4px' }}>· {f}</li>)}
          </ul>
          <div style={{ fontSize: '24px', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
            {lang === 'ko' ? '₩59,000' : '$59'}
          </div>
          {proSaving > 0 && (
            <div style={{ fontSize: '11px', marginTop: '4px', color: proSaving > 0 ? 'rgba(255,255,255,.8)' : 'var(--green)' }}>
              {c.proSaveLabel(proSaving)}
            </div>
          )}
        </div>
      </div>

      {/* 합계 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--green-pale)', borderRadius: '8px', padding: '14px 20px', marginBottom: '28px' }}>
        <span style={{ fontSize: '14px', color: 'var(--green)' }}>{c.totalLabel} (종량제 기준)</span>
        <span style={{ fontSize: '22px', fontFamily: 'EB Garamond, serif', color: 'var(--green)', fontWeight: 500 }}>{fmt(totalCost)}</span>
      </div>

      {/* 슬라이더 3개 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* 환자 수 */}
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

        {/* 녹음 시간 */}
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

        {/* 월 근무일 — 5~30일 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label style={{ fontSize: '13px', color: 'var(--ink-3)' }}>{c.slider3Label}</label>
            <span style={{ fontSize: '13px', fontWeight: 500, background: 'var(--border)', padding: '2px 10px', borderRadius: '4px' }}>{days}</span>
          </div>
          <input type="range" min={5} max={30} step={1} value={days} onChange={e => setDays(Number(e.target.value))} style={{ width: '100%' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--ink-4)', marginTop: '4px' }}>
            <span>{c.slider3Min}</span><span>{c.slider3Max}</span>
          </div>
        </div>
      </div>

      {/* 메타 */}
      <div style={{ display: 'flex', gap: '24px', fontSize: '12px', color: 'var(--ink-4)', borderTop: '1px solid var(--border)', paddingTop: '16px', flexWrap: 'wrap' }}>
        <div><span>{c.workDaysLabel} </span><strong style={{ color: 'var(--ink)' }}>{days}{lang === 'ko' ? '일' : ' days'}</strong></div>
        <div><span>{c.totalMinsLabel} </span><strong style={{ color: 'var(--ink)' }}>{totalMins.toLocaleString()}{lang === 'ko' ? '분' : ' min'}</strong></div>
        <div><span>{c.rateLabel} </span><strong style={{ color: 'var(--ink)' }}>{lang === 'ko' ? `₩${PRICE_PER_MINUTE}` : `$${(PRICE_PER_MINUTE/1300).toFixed(3)}`}</strong></div>
      </div>
    </div>
  )
}
