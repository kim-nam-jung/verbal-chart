// components/ui/ChargePanel.tsx
// 충전 금액 선택 UI + 토스 SDK 호출
// 단가는 lib/constants/pricing.ts에서 import — 절대 여기서 하드코딩 금지
// TODO: 사업자 등록 후 NEXT_PUBLIC_TOSS_CLIENT_KEY 환경변수 실키로 교체

'use client'

import { useState, useEffect } from 'react'
import { CHARGE_PLANS, type ChargePlanId } from '@/lib/constants/pricing'
import type { CreditBalance } from '@/lib/services/billing/creditService'

interface Props {
  initialBalance: CreditBalance
  successParam?: string
  paymentKey?: string
  orderId?: string
  amount?: string
  errorCode?: string
  errorMessage?: string
}

export default function ChargePanel({
  initialBalance,
  successParam,
  paymentKey,
  orderId,
  amount,
  errorMessage,
}: Props) {
  const [balance, setBalance] = useState(initialBalance)
  const [selectedPlan, setSelectedPlan] = useState<ChargePlanId>('plan_300')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  // 토스 리다이렉트 후 결제 확인
  useEffect(() => {
    if (successParam === 'true' && paymentKey && orderId && amount) {
      handleConfirm(paymentKey, orderId, Number(amount))
    } else if (successParam === 'false') {
      setStatus('error')
      setMessage(errorMessage ?? '결제가 취소되었습니다.')
    }
  }, [])

  const handleConfirm = async (pk: string, oid: string, amt: number) => {
    setLoading(true)
    const res = await fetch('/api/payment/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentKey: pk, orderId: oid, amount: amt }),
    })
    const data = await res.json()
    if (data.success) {
      setStatus('success')
      setMessage(`${data.minutes}분이 충전되었습니다!`)
      setBalance(prev => ({
        ...prev,
        totalMinutes: prev.totalMinutes + data.minutes,
        remainingMinutes: prev.remainingMinutes + data.minutes,
      }))
    } else {
      setStatus('error')
      setMessage(data.error ?? '결제 확인 실패')
    }
    setLoading(false)
  }

  const handleCharge = async () => {
    setLoading(true)
    try {
      // 1. orderId 생성
      const prepRes = await fetch('/api/payment/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: selectedPlan }),
      })
      const prep = await prepRes.json()
      if (!prep.orderId) throw new Error('결제 준비 실패')

      // 2. 토스 SDK 로드
      // TODO: 환경변수 NEXT_PUBLIC_TOSS_CLIENT_KEY 실키로 교체 (사업자 등록 후)
      const tossClientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY
      if (!tossClientKey) throw new Error('결제 키 미설정')

      // @ts-ignore
      const { loadTossPayments } = await import('@tosspayments/payment-sdk')
      const toss = await loadTossPayments(tossClientKey)

      await toss.requestPayment('카드', {
        amount: prep.amount,
        orderId: prep.orderId,
        orderName: prep.orderName,
        customerName: prep.customerName,
        successUrl: `${window.location.origin}/charge?success=true`,
        failUrl: `${window.location.origin}/charge?success=false`,
      })
    } catch (e: unknown) {
      const err = e as Error
      // 사용자가 직접 결제창 닫은 경우 무시
      if (!err.message?.includes('사용자')) {
        setStatus('error')
        setMessage(err.message ?? '결제 오류가 발생했습니다.')
      }
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">

      {/* 현재 잔액 */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <p className="text-xs text-gray-400 mb-1">현재 잔액</p>
        <p className="text-3xl font-bold text-green-800">
          {balance.remainingMinutes}분
          <span className="text-sm font-normal text-gray-400 ml-2">
            (총 {balance.totalMinutes}분 중)
          </span>
        </p>
        <p className="text-xs text-gray-400 mt-1">
          약 {balance.remainingMinutes}건 차트 생성 가능
        </p>
      </div>

      {/* 상태 메시지 */}
      {status === 'success' && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-800 text-sm">
          ✓ {message}
        </div>
      )}
      {status === 'error' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
          ✕ {message}
        </div>
      )}

      {/* 플랜 선택 */}
      <div className="space-y-3">
        {CHARGE_PLANS.map(plan => (
          <button
            key={plan.id}
            onClick={() => setSelectedPlan(plan.id)}
            className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left
              ${selectedPlan === plan.id
                ? 'border-green-600 bg-green-50'
                : 'border-gray-100 bg-white hover:border-gray-200'}`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-800">{plan.label}</span>
                {plan.popular && (
                  <span className="text-xs bg-green-700 text-white px-2 py-0.5 rounded-full">인기</span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">{plan.desc}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-green-800">₩{plan.amount.toLocaleString()}</p>
              <p className="text-xs text-gray-400">분당 ₩40</p>
            </div>
          </button>
        ))}
      </div>

      {/* 충전 버튼 */}
      <button
        onClick={handleCharge}
        disabled={loading}
        className="w-full bg-green-700 text-white py-4 rounded-xl font-bold text-sm hover:bg-green-800 transition-colors disabled:opacity-60"
      >
        {loading ? '처리 중...' : '충전하기'}
      </button>

      <p className="text-xs text-gray-400 text-center">
        토스페이먼츠 보안 결제 · 언제든 환불 가능
      </p>

      {/* TODO: 사업자 등록 후 테스트 모드 안내 제거 */}
      <p className="text-xs text-center text-amber-500">
        ⚠ 현재 테스트 모드 — 실제 결제가 이루어지지 않습니다
      </p>

    </div>
  )
}
