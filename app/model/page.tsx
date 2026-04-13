import '../landing.css'
import ScrollInit from '@/components/landing/ScrollInit'
import Navbar from '@/components/landing/Navbar'
import OurModel from '@/components/landing/OurModel'
import { CTA, Footer } from '@/components/landing/CTAFooter'

export const metadata = {
  title: 'VerbalChart — 비즈니스 모델',
  description: '왜 무료인지 투명하게 말씀드립니다. VerbalChart의 운영 원칙 3가지.',
}

export default function ModelPage() {
  return (
    <main>
      <ScrollInit />
      <Navbar lang="ko" />
      <OurModel lang="ko" />
      <CTA lang="ko" />
      <Footer lang="ko" />
    </main>
  )
}
