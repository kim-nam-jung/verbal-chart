const features = [
  { icon: '🎙️', title: '실시간 전사 + 적응형 디바운스', desc: '환자가 말을 번복해도 자동 감지해 최종 진술만 반영합니다.', badge: '핵심 특허 기술' },
  { icon: '🖥️', title: 'Zero-Click 단일 화면', desc: '창 전환도 클릭도 없습니다. SOAP 항목이 실시간 자동 채워집니다.', badge: 'UI/UX 특허 출원 중' },
  { icon: '⚖️', title: '법적 보호 차팅 자동 강조', desc: '동의서, 합병증 설명 등 법적으로 중요한 문구를 자동으로 하이라이트합니다.', badge: null },
  { icon: '💊', title: 'DUR 약물 경고', desc: '식약처 DUR API 연동으로 금기 약물을 빨간 배지로 즉시 경고합니다.', badge: null },
  { icon: '🏥', title: 'KCD 상병 코드 자동 추천', desc: '진료 내용에서 KCD 코드를 자동 추출, 원클릭 복사로 EMR에 바로 입력합니다.', badge: null },
  { icon: '⌨️', title: '단축키 지원', desc: 'Ctrl+Enter 한 번으로 SOAP + KCD 전체 클립보드 복사. 마우스 이동 불필요.', badge: null },
]

export default function Features() {
  return (
    <section id="features" className="py-24 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">진료 현장을 위해 설계된 기능들</h2>
          <p className="text-gray-500 text-lg">개발자가 아닌, 의사가 만들었습니다.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {features.map(f => (
            <div key={f.title} className="p-6 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
              {f.badge && <span className="inline-block text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full mb-2">{f.badge}</span>}
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
