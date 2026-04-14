// app/(app)/charge/page.tsx
// 충전 페이지 — 토스 리다이렉트 후 성공/실패 처리 포함

import { createClient } from '@/lib/supabase/server'
import { getCreditBalance } from '@/lib/services/billing/creditService'
import ChargePanel from '@/components/ui/ChargePanel'
import { redirect } from 'next/navigation'

export default async function ChargePage({
  searchParams,
}: {
  searchParams: {
    success?: string
    orderId?: string
    paymentKey?: string
    amount?: string
    code?: string
    message?: string
  }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const balance = await getCreditBalance(user.id)

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-green-800 mb-2">크레딧 충전</h1>
        <p className="text-gray-500 text-sm mb-8">분당 ₩40 · 선충전 후사용 · 광고 없음</p>
        <ChargePanel
          initialBalance={balance}
          successParam={searchParams.success}
          paymentKey={searchParams.paymentKey}
          orderId={searchParams.orderId}
          amount={searchParams.amount}
          errorCode={searchParams.code}
          errorMessage={searchParams.message}
        />
      </div>
    </div>
  )
}
