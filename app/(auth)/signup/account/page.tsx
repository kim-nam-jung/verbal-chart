import { cookies } from 'next/headers'
import LoginForm from '@/components/ui/LoginForm'

export default async function AccountPage() {
  const cookieStore = await cookies()
  const country = cookieStore.get('vc-country')?.value ?? 'KR'

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="w-full
