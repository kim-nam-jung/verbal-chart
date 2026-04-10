import Link from 'next/link'
export default function Hero() {
  return (
    <section className="pt-32 pb-20 px-6 bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto text-center">
        <span className="inline-block bg-blue-100 text-blue-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
          AI 기반 의료 차팅 자동화
        </span>
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
          진료에만 집중하세요.<br/>
          <span className="text-blue-600">차트는 VerbalChart가</span> 씁니다.
        </h1>
        <p className="text-xl text-gray-500 mb-4 max-w-2xl mx-auto leading-relaxed">
          환자 대화를 실시간 전사하고 SOAP 노트를 자동 완성합니다.<br/>
          클릭 한 번 없이, 진료가 끝나면 차트도 끝납니다.
        </p>
        <p className="text-base text-blue-500 font-medium mb-10">
          VerbalChart로 Verbal Charting하세요.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/login" className="bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
            무료 체험 시작하기
          </Link>
          <a href="#how" className="bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg border border-gray-200 hover:border-blue-300 transition-colors">
            사용 흐름 보기 →
          </a>
        </div>
        {/* Mock UI */}
        <div className="mt-14 rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-200 overflow-hidden max-w-3xl mx-auto text-left">
          <div className="bg-gray-50 border-b border-gray-200 px-4 py-2.5 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400"/><div className="w-3 h-3 rounded-full bg-yellow-400"/><div className="w-3 h-3 rounded-full bg-green-400"/>
            <span className="ml-2 text-xs text-gray-400">VerbalChart — 진료 중</span>
            <span className="ml-auto flex items-center gap-1 text-xs text-red-500"><span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"/>녹음 중</span>
          </div>
          <div className="grid grid-cols-4 text-sm divide-x divide-gray-100">
            <div className="p-4 col-span-1">
              <p className="text-xs font-semibold text-gray-400 mb-2">실시간 전사</p>
              <p className="text-gray-400 text-xs mb-1">어디가 불편해서 오셨어요?</p>
              <p className="text-gray-600 text-xs bg-blue-50 border-l-2 border-blue-400 px-2 py-0.5 rounded">3일 전부터 목이 너무 아프고 열도 나요</p>
            </div>
            <div className="p-4 col-span-2 bg-blue-50/30">
              <p className="text-xs font-semibold text-gray-400 mb-2">SOAP 노트</p>
              <div className="space-y-1.5 text-xs">
                <p><span className="font-bold text-blue-600">S</span> <span className="text-gray-700">3일 전부터 인후통, 발열 호소</span></p>
                <p><span className="font-bold text-green-600">O</span> <span className="text-gray-400">작성 중...</span></p>
                <p><span className="font-bold text-purple-600">A</span> <span className="text-gray-400">—</span></p>
                <p><span className="font-bold text-orange-600">P</span> <span className="text-gray-400">—</span></p>
              </div>
            </div>
            <div className="p-4 col-span-1">
              <p className="text-xs font-semibold text-gray-400 mb-2">KCD 추천</p>
              <div className="text-xs space-y-1">
                <p className="text-blue-600 font-bold">J06.9 <span className="text-gray-500 font-normal">상기도감염</span></p>
                <p className="text-blue-600 font-bold">J02.9 <span className="text-gray-500 font-normal">급성 인두염</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
