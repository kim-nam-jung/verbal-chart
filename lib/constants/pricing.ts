// lib/constants/pricing.ts
// 단가/플랜 정보 중앙 관리 — 절대 하드코딩 금지
// 가격 변경 시 이 파일만 수정하면 전체 반영됨
// 2026-04-14 확정: 분당 ₩40, Pro ₩59,000

export const PRICE_PER_MINUTE = 40 // 종량제 분당 단가 (원)

export const PRO_MONTHLY_PRICE = 59000 // Pro 월정액 (원)

export const FREE_MONTHLY_MINUTES = 60 // Free 플랜 월 무료 제공 분 (베타 기간)

export const FREE_AD_CREDIT_MINUTES = 10 // 광고 1회 시청 시 적립 크레딧 (분)

// 충전 플랜 목록
export const CHARGE_PLANS = [
  {
    id: 'plan_60',
    minutes: 60,
    amount: 2400,   // 60분 × ₩40
    label: '1시간',
    desc: '약 30건 차트',
    popular: false,
  },
  {
    id: 'plan_300',
    minutes: 300,
    amount: 12000,  // 300분 × ₩40
    label: '5시간',
    desc: '약 150건 차트',
    popular: true,
  },
  {
    id: 'plan_600',
    minutes: 600,
    amount: 24000,  // 600분 × ₩40
    label: '10시간',
    desc: '약 300건 차트',
    popular: false,
  },
] as const

export type ChargePlanId = typeof CHARGE_PLANS[number]['id']
