'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Country = string

export default function VerifyForm({ country }: { country: Country }) {
  const router = useRouter()
  const [step, setStep] = useState<'idle' | 'pending' | 'done'>('idle')

  const isKR = country === 'KR'

  const handleVerify = async () => {
    setStep('pending')
    // TODO: 포트원 SDK 호출 + 보건복지부 면허조회 API 연동 예정
    // 현재는 UI 테스트용으로 2초 후 성공 처리
    await new Promise(r => setTimeout(r, 2000))
    setStep('done')
  }

  const handleNext = () => {
    router.push('/signup/account')
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">

      {step === 'idle' && (
        <>
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            {isKR ? '의사 면허 본인인증' : 'Medical License Verification'}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            {isKR
              ? 'VerbalChart는 의료인 전용 서비스입니다.\n휴대폰 본인인증 후 의사 면허를 자동으로 확인합니다.'
              : 'VerbalChart is for licensed medical professionals only.\nPlease verify your identity to continue.'}
          </p>

          <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6 text-sm text-green-800 space-y-1.5">
            <p className="font-medium">인증 절차</p>
            {isKR ? (
              <>
                <p>① 휴대폰 본인인증 (PASS / 카카오 / 네이버)</p>
                <p>② 보건복지부 의사 면허 자동 조회</p>
                <p>③ 확인 완료 시 계정 생성 진행</p>
              </>
            ) : (
              <>
                <p>① Phone / ID verification</p>
                <p>② Medical license check</p>
                <p>③ Proceed to account setup</p>
              </>
            )}
          </div>

          <button
            onClick={handleVerify}
            className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-800 transition-colors"
          >
            {isKR ? '본인인증 시작' : 'Start Verification'}
          </button>

          <p className="text-xs text-gray-400 text-center mt-4">
            {isKR
              ? '인증 정보는 면허 확인 용도로만 사용되며 저장되지 않습니다.'
              : 'Your information is used only for license verification and is not stored.'}
          </p>
        </>
      )}

      {step === 'pending' && (
        <div className="flex flex-col items-center justify-center py-10 gap-4">
          <div className="w-10 h-10 border-4 border-green-200 border-t-green-700 rounded-full animate-spin" />
          <p className="text-sm text-gray-500">
            {isKR ? '인증 진행 중...' : 'Verifying...'}
          </p>
          <p className="text-xs text-gray-400">
            {isKR ? '(현재 API 연동 준비 중입니다)' : '(API integration in progress)'}
          </p>
        </div>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-7 h-7 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div className="text-center">
            <p className="font-semibold text-gray-800">
              {isKR ? '의사 면허 확인 완료' : 'Verification Complete'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {isKR ? '계정 설정을 계속 진행해주세요.' : 'Please proceed to account setup.'}
            </p>
          </div>
          <button
            onClick={handleNext}
            className="w-full bg-green-700 text-white py-3 rounded-xl font-semibold text-sm hover:bg-green-800 transition-colors mt-2"
          >
            {isKR ? '계속하기 →' : 'Continue →'}
          </button>
        </div>
      )}

    </div>
  )
}
