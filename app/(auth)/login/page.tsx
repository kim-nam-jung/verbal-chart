import LoginForm from '@/components/ui/LoginForm'
export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <a href="/" className="text-2xl font-bold text-blue-600">VerbalChart</a>
          <p className="text-gray-500 mt-2 text-sm">AI 의료 차팅 자동화</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
