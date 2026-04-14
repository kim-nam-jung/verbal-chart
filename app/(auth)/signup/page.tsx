import VerifyForm from '@/components/ui/VerifyForm'
import { cookies } from 'next/headers'

export default async function SignupPage() {
  const cookieStore = await cookies()
  const country = cookieStore.get('vc-country')?.value ?? 'KR'

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="text-2xl font-bold text-green-800">VerbalChart</a>
          <p className="text-gray-500 mt-2 text-sm">회원가입 — 1단계: 본인인증</p>
        </div>
        <VerifyForm country={country} />
      </div>
    </div>
  )
}
