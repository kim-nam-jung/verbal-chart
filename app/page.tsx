import './landing.css'
import ScrollInit from '@/components/landing/ScrollInit'
import Navbar from '@/components/landing/Navbar'
import Hero from '@/components/landing/Hero'
import OurModel from '@/components/landing/OurModel'
import Features from '@/components/landing/Features'
import Pricing from '@/components/landing/Pricing'
import Marketplace from '@/components/landing/Marketplace'
import { CTA, Footer } from '@/components/landing/CTAFooter'

export const metadata = {
  title: 'VerbalChart — AI 의료 차팅 플랫폼',
  description: '음성으로 SOAP 노트와 KCD 코드를 자동 생성. 한국 의료진을 위한 AI 차팅 플랫폼.',
}

export default function LandingPage() {
  return (
    <main>
      <ScrollInit />
      <Navbar lang="ko" />
      <Hero lang="ko" />
      <OurModel lang="ko" />
      <Features lang="ko" />
      <Pricing lang="ko" />
      <Marketplace lang="ko" />
      <CTA lang="ko" />
      <Footer lang="ko" />
    </main>
  )
}
