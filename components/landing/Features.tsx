const t = {
  ko: {
    eyebrow: 'FEATURES',
    title: '진료에 필요한 모든 것',
    sub: '음성 인식부터 KCD 코드, EMR 복사까지. 차팅의 전 과정을 자동화합니다.',
    items: [
      {
        title: '실시간 STT',
        body: '고정밀 음성 인식.\n의학 용어와 한국어 혼용 발화에 최적화.',
      },
      {
        title: 'SOAP 자동 생성',
        body: '전문과별 템플릿을 반영한\nSOAP 구조화.',
      },
      {
        title: 'KCD 코드 추출',
        body: '진료 내용에서 KCD 진단코드를 자동 추출.\n수작업 코딩 불필요.',
      },
      {
        title: 'DUR 약물 경보',
        body: '처방 약물의 상호작용·금기 사항을\n실시간으로 확인.',
      },
      {
        title: '원클릭 EMR 복사',
        body: '섹션별 복사 버튼으로\n기존 EMR에 바로 붙여넣기.',
      },
      {
        title: '전문과 템플릿',
        body: '산부인과·내과·정형외과·소아과 등\n전문과별 특화 SOAP 구조 제공.',
      },
    ],
  },
  en: {
    eyebrow: 'FEATURES',
    title: 'Everything you need for clinical documentation',
    sub: 'From voice recognition to diagnosis codes and EMR copy — fully automated.',
    items: [
      {
        title: 'Real-time STT',
        body: 'High-accuracy speech recognition,\noptimised for medical terminology.',
      },
      {
        title: 'Auto SOAP notes',
        body: 'Structured SOAP notes with\nspecialty-specific templates.',
      },
      {
        title: 'Diagnosis code extraction',
        body: 'Automatically extracts diagnosis codes.\nNo manual coding required.',
      },
      {
        title: 'Drug interaction alerts',
        body: 'Real-time DUR checks for\ninteractions and contraindications.',
      },
      {
        title: 'One-click EMR copy',
        body: 'Per-section copy buttons.\nPaste directly into any EMR.',
      },
      {
        title: 'Specialty templates',
        body: 'Tailored SOAP structures for\nOB/GYN, internal medicine, orthopaedics, and more.',
      },
    ],
  },
}

const icons = [
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="#0f3d34" strokeWidth="1.5" strokeLinecap="round" key="mic"><circle cx="10" cy="8" r="3"/><path d="M6 8a4 4 0 008 0M10 12v3"/></svg>,
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="#0f3d34" strokeWidth="1.5" strokeLinecap="round" key="doc"><rect x="4" y="3" width="12" height="14" rx="2"/><path d="M7 7h6M7 10h6M7 13h4"/></svg>,
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="#0f3d34" strokeWidth="1.5" strokeLinecap="round" key="tag"><circle cx="10" cy="10" r="7"/><path d="M10 7v3l2 2"/></svg>,
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="#0f3d34" strokeWidth="1.5" strokeLinecap="round" key="alert"><path d="M10 3L3 16h14L10 3z"/><path d="M10 10v2M10 14h.01"/></svg>,
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="#0f3d34" strokeWidth="1.5" strokeLinecap="round" key="copy"><rect x="7" y="7" width="9" height="10" rx="1"/><path d="M4 13V4a1 1 0 011-1h9"/></svg>,
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="#0f3d34" strokeWidth="1.5" strokeLinecap="round" key="star"><path d="M10 3l2 4 5 .7-3.5 3.4.8 5L10 14l-4.3 2.1.8-5L3 7.7 8 7z"/></svg>,
]

export default function Features({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  return (
    <section className="vc-features" id="features">
      <div className="vc-section-eyebrow vc-fade">{c.eyebrow}</div>
      <h2 className="vc-model-title vc-fade vc-delay-1" style={{ color: 'var(--ink)' }}>{c.title}</h2>
      <p style={{ color: 'var(--ink-3)', fontSize: '16px', marginTop: '8px' }} className="vc-fade vc-delay-1">{c.sub}</p>
      <div className="vc-features-grid">
        {c.items.map((item, i) => (
          <div key={item.title} className="vc-fade vc-delay-2">
            <div className="vc-feature-icon">{icons[i]}</div>
            <div className="vc-feature-title">{item.title}</div>
            <div className="vc-feature-body" style={{ whiteSpace: 'pre-line' }}>{item.body}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
