// lib/services/billing/creditService.ts
//
// 충전제 비즈니스 로직 전담
// 나중에 구독제 추가 시 subscriptionService.ts만 추가하면 됨
// 이 파일은 건드리지 않아도 됨

import { createClient } from '@/lib/supabase/server'

export interface CreditBalance {
  totalMinutes: number
  usedMinutes: number
  remainingMinutes: number
}

// 잔액 조회
export async function getCreditBalance(userId: string): Promise<CreditBalance> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('credit_balance')
    .select('total_minutes, used_minutes')
    .eq('user_id', userId)
    .single()

  if (error || !data) {
    return { totalMinutes: 0, usedMinutes: 0, remainingMinutes: 0 }
  }

  return {
    totalMinutes: data.total_minutes,
    usedMinutes: data.used_minutes,
    remainingMinutes: data.total_minutes - data.used_minutes,
  }
}

// 크레딧 차감 (차트 생성 시 호출)
export async function useCredits(userId: string, minutes: number): Promise<void> {
  const supabase = await createClient()

  // 잔액 확인
  const balance = await getCreditBalance(userId)
  if (balance.remainingMinutes < minutes) {
    throw new Error('크레딧이 부족합니다')
  }

  // used_minutes 증가
  await supabase
    .from('credit_balance')
    .update({
      used_minutes: balance.usedMinutes + minutes,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId)

  // 거래 내역 기록
  await supabase.from('credit_transactions').insert({
    user_id: userId,
    type: 'use',
    minutes,
    description: `차트 생성 ${minutes}분 차감`,
  })
}

// 크레딧 충전 (토스 웹훅 성공 시 호출)
export async function chargeCredits(
  userId: string,
  minutes: number,
  amount: number,
  tossPaymentKey: string,
  tossOrderId: string
): Promise<void> {
  const supabase = await createClient()

  // 기존 잔액 가져오기
  const { data } = await supabase
    .from('credit_balance')
    .select('total_minutes')
    .eq('user_id', userId)
    .single()

  const currentTotal = data?.total_minutes ?? 0

  // upsert (없으면 생성, 있으면 업데이트)
  await supabase.from('credit_balance').upsert({
    user_id: userId,
    total_minutes: currentTotal + minutes,
    updated_at: new Date().toISOString(),
  })

  // 거래 내역 기록
  await supabase.from('credit_transactions').insert({
    user_id: userId,
    type: 'charge',
    minutes,
    amount,
    toss_payment_key: tossPaymentKey,
    toss_order_id: tossOrderId,
    description: `${Math.floor(minutes / 60)}시간 충전`,
  })
}
