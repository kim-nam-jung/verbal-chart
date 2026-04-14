// app/api/payment/prepare/route.ts
// 결제 준비: orderId 생성 후 반환
// 토스는 결제 요청 전 고유 orderId가 필요함
// 단가는 lib/constants/pricing.ts에서만 관리

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { CHARGE_PLANS, type ChargePlanId } from '@/lib/constants/pricing'
import { randomUUID } from 'crypto'

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: '로그인 필요' }, { status: 401 })

  const { planId } = await req.json() as { planId: ChargePlanId }
  const plan = CHARGE_PLANS.find(p => p.id === planId)
  if (!plan) return NextResponse.json({ error: '잘못된 플랜' }, { status: 400 })

  const orderId = `vc_${randomUUID().replace(/-/g, '').slice(0, 20)}`

  // 결제 대기 내역 미리 저장 (confirm 시 검증용)
  await supabase.from('credit_transactions').insert({
    user_id: user.id,
    type: 'pending',
    minutes: plan.minutes,
    amount: plan.amount,
    toss_order_id: orderId,
    description: `${plan.label} 충전 대기`,
  })

  return NextResponse.json({
    orderId,
    amount: plan.amount,
    orderName: `VerbalChart ${plan.label} 충전`,
    customerName: user.email,
  })
}
