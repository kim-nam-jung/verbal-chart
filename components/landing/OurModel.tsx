const t = {
  ko: {
    eyebrow: 'OUR MODEL',
    title: '왜 이렇게 좋은 서비스가\n합리적인 가격인가요?',
    sub: '세 가지 수익 구조가 서비스를 지탱합니다. 의사에게 좋고, 제약사에게 유익하며, 환자에게도 투명합니다.',
    cards: [
      { num: '01', title: '충전 후 사용', body: '구독 없이 시간을 충전해 사용합니다. 쓴 만큼만 비용이 발생해 간헐적으로 쓰는 전공의도 부담 없습니다.' },
      { num: '02', title: '익명화 데이터 인사이트', body: '차등 정보 보호(DP) 기술로 개인 식별이 불가능한 집계 통계만 추출해 제약사·연구기관에 제공합니다. 원본 데이터는 저장하지 않습니다.' },
      { num: '03', title: '템플릿 마켓플레이스', body: '전문의가 만든 SOAP 템플릿을 거래하는 C2C 마켓입니다. 제작자는 사용량 기반으로 수익을 분배받습니다.' },
    ],
  },
  en: {
    eyebrow: 'OUR MODEL',
    title: 'Why is such a powerful\nservice so affordable?',
    sub: 'Three revenue streams keep the service sustainable — good for doctors, useful for pharma, transparent for patients.',
    cards: [
      { num: '01', title: 'Pay as you go', body: 'No subscription. Charge credits and use them. Only pay for what you use — ideal for residents and part-time physicians.' },
      { num: '02', title: 'Anonymised data insights', body: 'We extract only aggregate statistics using Differential Privacy — personal identification is mathematically impossible. No raw data is stored.' },
      { num: '03', title: 'Template marketplace', body: 'A C2C market where specialists share SOAP templates. Creators earn revenue proportional to usage — powered by our patented BM.' },
    ],
  },
}

export default function OurModel({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const c = t[lang]
  return (
    <section className="vc-model" id="model">
      <div className="vc-model-inner">
        <div className="vc-section-eyebrow vc-fade">{c.eyebrow}</div>
        <h2 className="vc-model-title vc-fade vc-delay-1" style={{ whiteSpace: 'pre-line' }}>{c.title}</h2>
        <p className="vc-model-sub vc-fade vc-delay-1">{c.sub}</p>
        <div className="vc-model-cards vc-fade vc-delay-2">
          {c.cards.map(card => (
            <div className="vc-model-card" key={card.num}>
              <div className="vc-model-num">{card.num}</div>
              <div className="vc-model-card-title">{card.title}</div>
              <div className="vc-model-card-body">{card.body}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
