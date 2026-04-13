import Link from 'next/link'

const t = {
  ko: {
    badge: '한국 의료진을 위한 AI 차팅 플랫폼',
    title1: '차트 작성은 끝났습니다.',
    title2: '이제 ',
    title3: '진료에만',
    title4: ' 집중하세요.',
    sub: 'VerbalChart는 진료실의 대화를 SOAP 노트와 KCD 코드로 자동 변환합니다. 기본 충전 후 사용, ',
    subBold: '이유는 아래에서.',
    cta1: '지금 시작하기 →',
    cta2: '왜 충전제인가요?',
    t1: '가입 즉시 사용', t2: '카드 등록 불필요', t3: 'EMR 변경 불필요',
    recLabel: '실시간 음성 기록',
    soapLabel: 'SOAP 자동 생성',
    patient: '환자', doctor: '의사',
    t1text: '3일 전부터 오른쪽 머리가 욱신거리고, 속도 좀 메스껍습니다.',
    d1text: '통증 강도는 10점 중 어느 정도세요?',
    t2text: '한 6점 정도요. 빛에 예민해진 것 같아요.',
    s: 'S', o: 'O', a: 'A', p: 'P',
    sText: '3일간 우측 두통 (NRS 6/10), 오심, 광과민성.',
    oText: '활력징후 정상. 신경학적 검진 이상 없음.',
    aText: '긴장성 두통 / 편두통 감별 필요',
    pText: 'NSAIDs 처방. 수분 섭취 권고. f/u 1주.',
    copyBtn: '차트 복사',
    previewUrl: '외래 진료 · 환자 #2041',
  },
  en: {
    badge: 'AI charting platform for physicians',
    title1: 'Charting is done.',
    title2: 'Focus on ',
    title3: 'your patient',
    title4: ', not the keyboard.',
    sub: 'VerbalChart converts clinical conversations into SOAP notes and diagnosis codes. Pay-as-you-go — ',
    subBold: 'see how below.',
    cta1: 'Get started →',
    cta2: 'How does pricing work?',
    t1: 'Start immediately', t2: 'No card required', t3: 'Works with any EMR',
    recLabel: 'Live transcription',
    soapLabel: 'Auto-generated SOAP',
    patient: 'Patient', doctor: 'Doctor',
    t1text: 'I\'ve had a throbbing headache on the right side for 3 days and feel nauseous.',
    d1text: 'On a scale of 1 to 10, how would you rate the pain?',
    t2text: 'About a 6. I\'ve also become sensitive to light.',
    s: 'S', o: 'O', a: 'A', p: 'P',
    sText: '3-day right-sided headache (NRS 6/10), nausea, photophobia.',
    oText: 'Vitals WNL. Neurological exam unremarkable.',
    aText: 'Tension headache / migraine — differentiation required.',
    pText: 'NSAIDs prescribed. Hydration advised. f/u 1 week.',
    copyBtn: 'Copy note',
    previewUrl: 'Outpatient · Patient #2041',
  },
}

export default function Hero({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  return (
    <section className="vc-hero">
      {/* Left */}
      <div>
        <div className="vc-hero-badge vc-fade">
          <div className="vc-hero-badge-dot" />
          {c.badge}
        </div>
        <h1 className="vc-hero-title vc-fade vc-delay-1">
          {c.title1}<br />
          {c.title2}<em>{c.title3}</em>{c.title4}
        </h1>
        <p className="vc-hero-sub vc-fade vc-delay-1">
          {c.sub}<strong>{c.subBold}</strong>
        </p>
        <div className="vc-hero-cta vc-fade vc-delay-2">
          <Link href="/login" className="vc-btn-primary-lg">{c.cta1}</Link>
          <a href="#model" className="vc-btn-secondary">{c.cta2}</a>
        </div>
        <div className="vc-trust vc-fade vc-delay-3">
          {[c.t1, c.t2, c.t3].map(item => (
            <div className="vc-trust-item" key={item}>
              <div className="vc-trust-check">
                <svg viewBox="0 0 10 10" width="10" height="10" stroke="#0f3d34" fill="none" strokeWidth="2" strokeLinecap="round">
                  <polyline points="2,5 4,7 8,3" />
                </svg>
              </div>
              {item}
            </div>
          ))}
        </div>
      </div>

      {/* Right — product preview */}
      <div className="vc-preview vc-fade vc-delay-2">
        <div className="vc-preview-bar">
          <div className="vc-preview-dots">
            {[0,1,2].map(i => <div key={i} className="vc-preview-dot" />)}
          </div>
          <div className="vc-preview-url">app.verbalchart.com / <span>{c.previewUrl}</span></div>
        </div>
        <div className="vc-preview-body">
          {/* Transcript */}
          <div className="vc-preview-left">
            <div className="vc-section-label">
              {c.recLabel}
              <div className="vc-rec-badge"><div className="vc-rec-dot" /> REC · 02:47</div>
            </div>
            <div className="vc-waveform">
              {[14,28,38,20,46,24,34,16,42,12,28,20,36,16,44,26,34].map((h,i) => (
                <div key={i} className="vc-wave-bar" style={{height:`${h}px`, animationDelay:`${i*0.06}s`}} />
              ))}
            </div>
            <hr className="vc-transcript-divider" />
            <div className="vc-speaker">{c.patient}</div>
            <div className="vc-transcript-line">{c.t1text}</div>
            <div className="vc-speaker">{c.doctor}</div>
            <div className="vc-transcript-line">{c.d1text}</div>
            <div className="vc-speaker">{c.patient}</div>
            <div className="vc-transcript-line">{c.t2text}</div>
          </div>
          {/* SOAP */}
          <div className="vc-preview-right">
            <div className="vc-section-label">{c.soapLabel}</div>
            {[
              { label: c.s, text: c.sText },
              { label: c.o, text: c.oText },
              { label: c.a, text: c.aText },
              { label: c.p, text: c.pText },
            ].map(({ label, text }) => (
              <div className="vc-soap-section" key={label}>
                <div className="vc-soap-label">{label}</div>
                <div className="vc-soap-content">{text}</div>
              </div>
            ))}
            <div className="vc-kcd-row">
              <span className="vc-kcd-badge">G43.9</span>
              <span className="vc-kcd-badge">R51</span>
            </div>
            <button className="vc-copy-btn">{c.copyBtn}</button>
          </div>
        </div>
      </div>
    </section>
  )
}
