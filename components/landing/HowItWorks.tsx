const steps = [
  { n: '01', title: '로그인', desc: '구글, 카카오, 네이버 또는 이메일로 30초 만에 가입하세요.' },
  { n: '02', title: '진료 시작', desc: '버튼 하나로 녹음 시작. 설치나 설정이 필요 없습니다.' },
  { n: '03', title: 'SOAP 자동 완성', desc: '대화가 진행되는 동안 SOAP 노트와 KCD 코드가 실시간으로 채워집니다.' },
  { n: '04', title: 'EMR에 붙여넣기', desc: '진료 종료 후 Ctrl+Enter로 전체 복사, 기존 EMR에 바로 붙여넣기하세요.' },
]

export default function HowItWorks() {
  return (
    <section id="how" className="py-24 px-6 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">어떻게 작동하나요?</h2>
          <p className="text-gray-500 text-lg">4단계, 클릭은 딱 1번.</p>
        </div>
        <div className="relative">
          <div className="hidden md:block absolute top-8 left-24 right-24 h-0.5 bg-blue-100" />
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map(s => (
              <div key={s.n} className="text-center relative">
                <div className="w-16 h-16 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200 relative z-10">{s.n}</div>
                <h3 className="font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
