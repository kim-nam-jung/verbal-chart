import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST() {
  const supabase = await createClient()

  // 로그인 확인
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 기존 active 세션 종료 (중복 방지)
  await supabase
    .from('mic_sessions')
    .update({ status: 'ended' })
    .eq('user_id', user.id)
    .eq('status', 'waiting')

  // 새 세션 생성
  const { data: session, error } = await supabase
    .from('mic_sessions')
    .insert({ user_id: user.id, status: 'waiting' })
    .select('id')
    .single()

  if (error || !session) {
    return NextResponse.json({ error: 'Failed to create session' }, { status: 500 })
  }

  return NextResponse.json({ session_id: session.id })
}
