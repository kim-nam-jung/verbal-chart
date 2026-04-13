import '../landing.css'
import ScrollInit from '@/components/landing/ScrollInit'
import Navbar from '@/components/landing/Navbar'
import Hero from '@/components/landing/Hero'
import OurModel from '@/components/landing/OurModel'
import Features from '@/components/landing/Features'
import Pricing from '@/components/landing/Pricing'
import Marketplace from '@/components/landing/Marketplace'
import { CTA, Footer } from '@/components/landing/CTAFooter'

export const metadata = {
  title: 'VerbalChart — AI Clinical Charting Platform',
  description: 'Auto-generate SOAP notes and diagnosis codes from voice. AI charting for physicians.',
}

export default function LandingPageEN() {
  return (
    <main>
      <ScrollInit />
      <Navbar lang="en" />
      <Hero lang="en" />
      <OurModel lang="en" />
      <Features lang="en" />
      <Pricing lang="en" />
      <Marketplace lang="en" />
      <CTA lang="en" />
      <Footer lang="en" />
    </main>
  )
}
