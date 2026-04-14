import { cookies } from 'next/headers'
import LoginForm from '@/components/ui/LoginForm'

export default async function LoginPage() {
  const cookieStore = await cookies()
  const country = cookieStore.get('vc-country')?.value ?? 'KR'

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="text-2xl font-bold text-green-800">VerbalChart</a>
          <p className="text-gray-500 mt-2 text-sm">
            {country === 'KR' && 'AI 의료 차팅 자동화'}
            {country === 'JP' && 'AI医療チャート自動化'}
            {['US','NZ','AU'].includes(country) && 'AI Clinical Documentation'}
          </p>
        </div>
        <LoginForm country={country} />
      </div>
    </div>
  )
}import { cookies } from 'next/headers'
import LoginForm from '@/components/ui/LoginForm'

export default async function LoginPage() {
  const cookieStore = await cookies()
  const country = cookieStore.get('vc-country')?.value ?? 'KR'

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="text-2xl font-bold text-green-800">VerbalChart</a>
          <p className="text-gray-500 mt-2 text-sm">
            {country === 'KR' && 'AI 의료 차팅 자동화'}
            {country === 'JP' && 'AI医療チャート自動化'}
            {['US','NZ','AU'].includes(country) && 'AI Clinical Documentation'}
          </p>
        </div>
        <LoginForm country={country} />
      </div>
    </div>
  )
}
