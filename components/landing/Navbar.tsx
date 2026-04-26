import { createClient } from '@/lib/supabase/server'
import NavbarWrapper from './NavbarWrapper'

export default async function Navbar({ lang = 'ko' }: { lang?: 'ko' | 'en' }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return <NavbarWrapper isLoggedIn={!!user} lang={lang} />
}
