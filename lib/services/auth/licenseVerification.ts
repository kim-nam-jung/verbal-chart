// lib/services/auth/licenseVerification.ts
//
// ★ 검증 방식 교체 포인트 ★
// 지금: 소프트 검증 (패턴만 확인)
// 나중 (사업자 등록 후): 보건복지부 API로 이 함수 내부만 교체
// 나머지 코드는 검증 방식이 뭔지 알 필요 없음

export interface LicenseVerifyResult {
  verified: boolean
  method: 'soft' | 'ministry_api'
  message?: string
}

export async function verifyMedicalLicense(
  licenseNumber: string,
  name: string,
  country: string = 'KR'
): Promise<LicenseVerifyResult> {

  // 해외 유저는 소프트 검증 (면허 입력 생략)
  if (country !== 'KR') {
    return { verified: true, method: 'soft', message: '해외 유저 소프트 검증' }
  }

  // TODO: 사업자 등록 후 보건복지부 API로 교체
  // 지금은 패턴 검증만
  // if (process.env.MINISTRY_API_KEY) {
  //   return await verifyWithMinistryApi(licenseNumber, name)
  // }

  // 한국 의사면허 패턴: 숫자 5-6자리
  const pattern = /^\d{5,6}$/
  if (!pattern.test(licenseNumber.trim())) {
    return {
      verified: false,
      method: 'soft',
      message: '면허번호 형식이 올바르지 않습니다 (숫자 5-6자리)',
    }
  }

  return {
    verified: true,
    method: 'soft',
    message: '소프트 검증 완료 (추후 보건복지부 API 검증 예정)',
  }
}
