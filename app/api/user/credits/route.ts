// app/api/user/credits/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCreditBalance } from '@/lib/services/billing/creditService'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: '로그인 필요' }, { status: 401 })

  const balance = await getCreditBalance(user.id)
  return NextResponse.json(balance)
}
