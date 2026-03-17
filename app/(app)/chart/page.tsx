import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ChartRoom from '@/components/chart/ChartRoom'

export default async function ChartPage() {
  const supabase = await createClient()

  // getUser()는 서버에서 JWT를 검증 → 위변조 불가
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const userName = user.user_metadata?.name ?? user.email ?? '선생님'

  return <ChartRoom userName={userName} />
}
