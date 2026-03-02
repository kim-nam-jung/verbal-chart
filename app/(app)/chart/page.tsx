import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { redirect } from 'next/navigation'
import ChartRoom from '@/components/chart/ChartRoom'

export default async function ChartPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return <ChartRoom userName={session.user?.name ?? '선생님'} />
}
