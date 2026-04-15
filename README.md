[README.md](https://github.com/user-attachments/files/26736656/README.md)
# VerbalChart
AI 기반 의료 차팅 자동화 — 실시간 STT + SOAP 자동 생성 + DUR + KCD

> 의사의 음성을 실시간으로 SOAP 노트 + KCD 코드로 변환하는 SaaS.
> 템플릿 마켓플레이스 BM 특허 출원 완료.

## 기술 스택
- **Next.js 14** (App Router)
- **Supabase Auth** (@supabase/ssr) — Google OAuth + 이메일/비밀번호 (NextAuth 사용 금지 — RLS 충돌 이력)
- **Supabase PostgreSQL** — RLS 적용, 의사 계정 및 크레딧 관리
- **Groq Whisper** — 한국어 실시간 STT
- **Gemini 2.0 Flash** — SOAP 노트 + KCD 코드 생성 (모델명 환경변수로 관리)
- **식약처 DUR API** — 약물 상호작용 경고
- **토스페이먼츠** — 크레딧 충전 결제 (사업자 등록 후 실키 발급 예정)

## 로컬 실행
```bash
# 1. 의존성 설치
npm install

# 2. 환경변수 설정
cp .env.local.example .env.local
# .env.local 파일을 열고 API 키 입력

# 3. 실행
npm run dev
```

## API 키 발급 방법

### 1. Groq (STT — 무료)
https://console.groq.com → API Keys → Create

### 2. Gemini (무료)
https://aistudio.google.com/app/apikey → Create API Key

### 3. Supabase (무료)
https://supabase.com → New Project → Settings → API
- `supabase_schema.sql` 내용을 SQL Editor에서 실행

### 4. Google OAuth
https://console.cloud.google.com → API & Services → Credentials
→ OAuth 2.0 클라이언트 ID 생성
→ 승인된 리디렉션 URI: `http://localhost:3000/auth/callback`

### 5. 토스페이먼츠 (사업자 등록 후)
https://developers.tosspayments.com → 테스트 키 발급
- `NEXT_PUBLIC_TOSS_CLIENT_KEY` — 클라이언트 키
- `TOSS_SECRET_KEY` — 시크릿 키

## Vercel 배포
1. GitHub에 push
2. vercel.com → New Project → GitHub 레포 선택
3. Environment Variables에 `.env.local` 내용 전부 입력
4. Deploy

> Vercel 배포 후 Google OAuth 앱의 Redirect URI를
> `https://your-domain.vercel.app/auth/callback` 으로 추가하세요.

## 폴더 구조
```
app/
  api/
    transcribe/           # Groq Whisper STT
    soap/                 # Gemini SOAP 생성
    dur/                  # 식약처 DUR API
    kcd/                  # Gemini KCD 코드 추천
    payment/
      prepare/            # 토스 결제 준비 (orderId 생성)
      confirm/            # 토스 결제 승인 + 크레딧 충전
    user/
      specialty/          # 전문과 저장/조회
      credits/            # 잔여 크레딧 조회
  auth/callback/          # Supabase OAuth 콜백
  auth/signout/           # 로그아웃
  (auth)/
    login/                # 로그인 페이지
    signup/               # 회원가입 1단계: 본인인증
    signup/account/       # 회원가입 2단계: 계정 설정
  (app)/
    chart/                # 차팅 페이지 (로그인 필요)
    charge/               # 크레딧 충전 페이지
  en/                     # 영문 랜딩페이지
  pricing/                # 가격 안내 페이지
  model/                  # 비즈니스 모델 페이지
  page.tsx                # 한국어 랜딩 페이지

components/
  landing/                # 랜딩페이지 섹션
    Navbar.tsx
    Hero.tsx
    Features.tsx
    Pricing.tsx           # 4개 플랜 (Free/종량제/Pro/Enterprise)
    PricingCalc.tsx       # 종량제 계산기 (월 근무일 슬라이더 포함)
    OurModel.tsx
  chart/
    ChartRoom.tsx         # 메인 차팅 UI (3단 레이아웃)
    TranscriptPanel.tsx   # 좌 25% — 실시간 전사
    SoapPanel.tsx         # 중 50% — SOAP 노트
    DecisionPanel.tsx     # 우 25% — KCD + DUR
    ChartHeader.tsx       # 상단 헤더 + 잔여 크레딧 표시
  ui/
    LoginForm.tsx         # 로그인 폼 (국가별 다국어)
    VerifyForm.tsx        # 본인인증 UI (API 연동 대기)
    SignupAccountForm.tsx # 계정 설정 폼
    ChargePanel.tsx       # 충전 플랜 선택 + 토스 SDK

lib/
  constants/
    pricing.ts            # 단가/플랜 중앙 관리 (하드코딩 금지)
  services/
    charting/
      transcription.ts    # Groq STT (플랫폼 교체 포인트)
      soapGeneration.ts   # Gemini SOAP 생성
      kcdService.ts
      durService.ts
    billing/
      creditService.ts    # 크레딧 잔액/충전/차감
    auth/
      licenseVerification.ts  # 의사 면허 소프트 검증
  supabase/
    client.ts             # 클라이언트용
    server.ts             # 서버용
  adaptiveDebounce.ts     # 적응형 디바운스
  specialties.ts          # 전문과 목록

middleware.ts             # Geo-IP 라우팅 (vc-country 쿠키)
```

## 비즈니스 모델
| 플랜 | 가격 | 대상 |
|------|------|------|
| Free | ₩0 (광고 시청 → 10분 크레딧) | 전공의, 체험 |
| 종량제 | 분당 ₩40, 선충전 | 간헐적 외래 |
| Pro | ₩59,000/월 무제한 | 헤비 유저 (월 25시간+) |
| Enterprise | 문의 | 의원/병원 단위 |

## 환자 데이터 보안 정책
- **진료 중 대화는 어디에도 저장되지 않습니다**
- 브라우저 탭을 닫으면 모든 내용이 소멸합니다
- 저장되는 것: 의사 계정 정보(이메일, 이름), 크레딧 잔액만
- STT/LLM 처리 시 Groq/Gemini 서버를 경유하나 저장은 안 됩니다
  (상용화 시 데이터 처리 계약서 확인 필요)

## 주요 설계 원칙
- NextAuth 사용 금지 (RLS 충돌 이력)
- Gemini 모델명 하드코딩 금지 → `GOOGLE_GEMINI_MODEL` 환경변수
- 단가 하드코딩 금지 → `lib/constants/pricing.ts`
- 레이어 구조: 컴포넌트 → API route → /lib/services → DB
