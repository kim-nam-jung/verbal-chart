import '../landing.css'
import ScrollInit from '@/components/landing/ScrollInit'
import Navbar from '@/components/landing/Navbar'
import Pricing from '@/components/landing/Pricing'
import PricingCalc from '@/components/landing/PricingCalc'
import { Footer } from '@/components/landing/CTAFooter'
import Link from 'next/link'

export const metadata = {
  title: 'VerbalChart — 가격 안내',
  description: '광고 기반 무료 플랜, 종량제, Pro 월정액, 의원 라이선스. 쓴 만큼만 내세요.',
}

export default function PricingPage() {
  return (
    <main>
      <ScrollInit />
      <Navbar lang="ko" />

      {/* 페이지 헤더 */}
      <div style={{ padding: 'clamp(40px, 8vw, 80px) clamp(20px, 5vw, 60px) 0', maxWidth: '1100px', margin: '0 auto' }}>
        <div className="vc-section-eyebrow vc-fade">— PRICING</div>
        <h1 className="vc-model-title vc-fade vc-delay-1" style={{ color: 'var(--ink)', marginBottom: '12px' }}>
          단순하고 <em style={{ fontStyle: 'italic', color: 'var(--green)' }}>투명한</em> 가격
        </h1>
        <p style={{ color: 'var(--ink-3)', fontSize: 'clamp(14px, 2vw, 16px)', marginBottom: '8px' }} className="vc-fade vc-delay-1">
          매달 나가는 고정비 부담을 덜어드립니다. 무료 사용부터 종량제 결제까지, 사용하지 않은 시간은 소멸 없이 무기한 유지됩니다.
        </p>
      </div>

      {/* 플랜 카드 */}
      <Pricing lang="ko" hideTitle />

      {/* 종량제 계산기 */}
      <div style={{ padding: '0 clamp(20px, 5vw, 60px) 60px', maxWidth: '1100px', margin: '0 auto' }}>
        <PricingCalc lang="ko" />
      </div>

      {/* FAQ */}
      <div style={{ padding: '0 clamp(20px, 5vw, 60px) 80px', maxWidth: '680px', margin: '0 auto' }}>
        <div className="vc-section-eyebrow" style={{ marginBottom: '24px' }}>자주 묻는 질문</div>
        {[
          {
            q: '광고는 어디에 표시되나요?',
            a: 'SOAP 노트 하단에 제약사 의약 정보 광고가 표시됩니다. 의사 전용 플랫폼으로 운영되며, 한국 의약품 광고 사전심의 기준을 준수합니다.',
          },
          {
            q: '충전한 크레딧이 만료되나요?',
            a: '아니요. 충전한 크레딧은 기한 없이 무기한 유지됩니다.',
          },
          {
            q: '종량제는 어떻게 측정하나요?',
            a: '실제 음성 녹음 시간(분) 기준으로 차감됩니다. 분당 ₩40이며 최소 충전 금액은 ₩2,400 (1시간)입니다.',
          },
          {
            q: 'Pro 플랜은 언제 유리한가요?',
            a: '월 25시간(1,500분) 이상 사용하는 경우 Pro 월정액(₩59,000)이 종량제보다 저렴합니다. 위 계산기로 본인 상황에 맞는 플랜을 확인해보세요.',
          },
          {
            q: 'Free 플랜 광고 크레딧은 어떻게 쌓나요?',
            a: '30초 의약품 광고를 1회 시청하면 10분 크레딧이 적립됩니다. 필요할 때마다 광고를 보고 충전하면 됩니다.',
          },
          {
            q: 'Enterprise는 얼마인가요?',
            a: '의원 규모와 사용 인원에 따라 협의합니다. 아래 문의 버튼을 눌러주세요.',
          },
        ].map(({ q, a }) => (
          <div key={q} style={{ borderBottom: '0.5px solid var(--border)', padding: '20px 0' }}>
            <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--ink)', marginBottom: '8px' }}>{q}</div>
            <div style={{ fontSize: '14px', color: 'var(--ink-3)', lineHeight: 1.7 }}>{a}</div>
          </div>
        ))}
        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <Link href="mailto:hello@verbalchart.com" className="vc-btn-primary-lg" style={{ display: 'inline-block' }}>
            Enterprise 문의하기 →
          </Link>
        </div>
      </div>

      <Footer lang="ko" />
    </main>
  )
}
