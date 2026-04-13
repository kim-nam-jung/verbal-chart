const t = {
  ko: {
    eyebrow: '— OUR MODEL',
    title: '왜 무료인지,',
    titleEm: '투명하게',
    titleEnd: ' 말씀드립니다.',
    sub: '"공짜는 없다"는 말을 압니다. 그래서 처음부터 끝까지 숨기지 않습니다.\nVerbalChart의 운영 원칙은 단 세 가지입니다.',
    cards: [
      {
        num: '01',
        title: '의약 전문 미디어로 운영됩니다.',
        body: '의학저널, CME 플랫폼처럼 VerbalChart는 의약 전문 정보 미디어입니다. 의사에게 신약·임상 정보를 전달하고자 하는 제약사가 이 플랫폼에 광고를 집행하고, 그 수익으로 차팅 서비스가 운영됩니다.',
        link: '광고 정책 보기 →',
      },
      {
        num: '02',
        title: '모든 데이터는 안전하게 보호됩니다.',
        body: '개인정보보호법·의료법을 준수합니다. 광고 타겟팅은 가입 시 입력한 진료과목만으로 이루어집니다. 향후 비식별·익명화 처리된 집계 정보는 의료 연구 및 공공 목적에 활용될 수 있으며, 이 경우 별도 고지합니다.',
        link: '개인정보 보호법 · 의료법 준수 →',
      },
      {
        num: '03',
        title: '광고가 싫다면, 사용한 만큼만 결제하세요.',
        body: '광고 노출 없이 사용하고 싶으신가요? 실제로 사용한 음성 처리량만큼만 결제하는 종량제 옵션을 제공합니다. 선택은 전적으로 의사에게 있습니다.',
        link: 'Pay-as-you-go 가격 보기 →',
        href: '#pricing',
      },
    ],
  },
  en: {
    eyebrow: '— OUR MODEL',
    title: 'Why it\'s free —',
    titleEm: 'transparently',
    titleEnd: ' explained.',
    sub: '"Nothing is free." We know. That\'s why we explain everything upfront.\nVerbalChart runs on three principles.',
    cards: [
      {
        num: '01',
        title: 'We operate as a medical media platform.',
        body: 'Like medical journals and CME platforms, VerbalChart is a professional medical information medium. Pharmaceutical companies that want to reach physicians place ads here — and that revenue funds the charting service.',
        link: 'View ad policy →',
      },
      {
        num: '02',
        title: 'All data is protected.',
        body: 'We comply with applicable privacy and medical regulations. Ad targeting is based solely on the specialty entered at sign-up. Any future use of de-identified aggregate data for medical research will be disclosed separately.',
        link: 'Privacy & compliance →',
      },
      {
        num: '03',
        title: 'Don\'t want ads? Pay only for what you use.',
        body: 'Prefer an ad-free experience? We offer a pay-as-you-go option — you pay only for the voice processing you actually use. The choice is entirely yours.',
        link: 'See pay-as-you-go pricing →',
        href: '#pricing',
      },
    ],
  },
}

export default function OurModel({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  return (
    <section className="vc-model" id="model">
      <div className="vc-model-inner">
        <div className="vc-section-eyebrow vc-fade">{c.eyebrow}</div>
        <h2 className="vc-model-title vc-fade vc-delay-1">
          {c.title}<br /><em style={{ fontStyle: 'italic', color: 'rgba(255,255,255,.75)' }}>{c.titleEm}</em>{c.titleEnd}
        </h2>
        <p className="vc-model-sub vc-fade vc-delay-1" style={{ whiteSpace: 'pre-line' }}>{c.sub}</p>
        <div className="vc-model-cards vc-fade vc-delay-2">
          {c.cards.map(card => (
            <div className="vc-model-card" key={card.num}>
              <div className="vc-model-num">{card.num}</div>
              <div className="vc-model-card-title">{card.title}</div>
              <div className="vc-model-card-body">{card.body}</div>
              <a
                href={card.href || '#'}
                style={{ display: 'inline-block', marginTop: '16px', fontSize: '13px', color: 'var(--green-light)', textDecoration: 'none', borderBottom: '1px solid rgba(143,177,164,.3)', paddingBottom: '2px' }}
              >
                {card.link}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
