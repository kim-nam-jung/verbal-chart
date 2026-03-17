// NextAuth SessionProvider 제거 완료
// Supabase Auth는 쿠키 기반으로 동작하므로 별도 Provider 불필요

export function Providers({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
