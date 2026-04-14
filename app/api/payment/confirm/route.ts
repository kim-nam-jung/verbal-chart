// app/api/payment/confirm/route.ts
// 토스 결제 최종 승인 + 크레딧 충전
// 토스 결제창 → 리다이렉트 → 여기서 서버 승인 후 chargeCredits 호출

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { chargeCredits } from '@/lib/services/billing/creditService'

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: '로그인 필요' }, { status: 401 })

  const { paymentKey, orderId, amount } = await req.json()

  // 1. 대기 거래 확인 (orderId + amount + user 일치 검증)
  const { data: pending } = await supabase
    .from('credit_transactions')
    .select('*')
    .eq('toss_order_id', orderId)
    .eq('user_id', user.id)
    .eq('type', 'pending')
    .single()

  if (!pending || pending.amount !== amount) {
    return NextResponse.json({ error: '결제 정보 불일치' }, { status: 400 })
  }

  // 2. 토스 서버에 최종 승인 요청
  // TODO: 사업자 등록 후 TOSS_SECRET_KEY 환경변수를 실키로 교체
  const tossSecretKey = process.env.TOSS_SECRET_KEY ?? ''
  if (!tossSecretKey) {
    return NextResponse.json({ error: '결제 키 미설정 (관리자 문의)' }, { status: 500 })
  }

  const encoded = Buffer.from(`${tossSecretKey}:`).toString('base64')

  const tossRes = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${encoded}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  })

  if (!tossRes.ok) {
    const err = await tossRes.json()
    return NextResponse.json({ error: err.message ?? '토스 승인 실패' }, { status: 400 })
  }

  // 3. 크레딧 충전 (creditService.ts 호출)
  await chargeCredits(user.id, pending.minutes, amount, paymentKey, orderId)

  return NextResponse.json({ success: true, minutes: pending.minutes })
}
