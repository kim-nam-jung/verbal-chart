import { cookies } from 'next/headers'
import SignupAccountForm from '@/components/ui/SignupAccountForm'

export default async function AccountPage() {
  const cookieStore = await cookies()
  const country = cookieStore.get('vc-country')?.value ?? 'KR'

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="text-2xl font-bold text-green-800">VerbalChart</a>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-green-200 text-green-700 text-xs flex items-center justify-center font-bold">✓</div>
              <span className="text-xs text-green-600">본인인증</span>
            </div>
            <div className="w-8 h-px bg-gray-300" />
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-full bg-green-700 text-white text-xs flex items-center justify-center font-bold">2</div>
              <span className="text-xs font-medium text-green-700">계정 설정</span>
            </div>
          </div>
        </div>
        <SignupAccountForm country={country} />
      </div>
    </div>
  )
}
