import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'ChartMate — AI 의료 차팅 자동화',
  description: '진료 대화를 실시간으로 SOAP 노트로. 의사는 환자에게 집중하세요.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-white text-gray-900 font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
