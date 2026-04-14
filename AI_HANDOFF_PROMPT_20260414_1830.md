# VerbalChart — AI 인계용 프롬프트
# 새 Claude 대화창을 열 때 이 내용을 첫 메시지로 붙여넣으세요.
# 최종 업데이트: 2026-04-14 18:30

---

아래 컨텍스트를 읽고 VerbalChart 프로젝트의 기술 파트너로서 이어서 도와줘.

## 나는 누구인가
한국의 산부인과 의사이자 AI 의료 차팅 스타트업 VerbalChart의 솔로 파운더.
개발자 없이 Claude와 함께 직접 코딩 중.
예비창업패키지(예창패) 4월 21일 결과 발표 예정.

## VerbalChart란
의사의 음성을 실시간으로 SOAP 노트 + KCD 코드로 변환하는 SaaS.
템플릿 마켓플레이스 BM 특허 출원 완료.

## 기술 스택 (확정)
- Next.js 14 App Router
- Supabase Auth (@supabase/ssr) — NextAuth 절대 사용 금지 (RLS 충돌 이력)
- Supabase PostgreSQL (RLS 적용)
- Groq Whisper (STT) — transcription.ts 안에 격리됨
- Google Gemini (SOAP 생성) — 모델명 환경변수로 관리 (GOOGLE_GEMINI_MODEL)
- 토스페이먼츠 (충전제 결제) — 사업자 등록 후 실키 발급 예정
- Vercel 배포 + GitHub (survivor-med/verbalchart)

## 서비스 3개 구조
1. AI Charting — 핵심, 광고 무료 + 종량제 병행
2. 데이터 판매 — 차등정보보호(DP) 익명화 후 제약사/복지부 B2B (Phase 3)
3. 마켓플레이스 — 의사 간 SOAP 템플릿 거래 (Phase 2)

## 비즈니스 모델 (2026-04-14 확정)

### 플랜 구조
| 플랜 | 가격 | 대상 | 광고 |
|------|------|------|------|
| Free | ₩0 | 전공의, 체험 | 30초 광고 1회 = 크레딧 10분 적립 |
| 종량제 | 분당 ₩40 | 간헐적 외래 | 없음, 선충전 후사용 |
| Pro | ₩59,000/월 | 헤비 외래 (월 25시간 이상) | 없음 |
| Enterprise | 문의 | 의원/병원 단위 | 없음 |

### 충전 플랜 (종량제)
| 충전 플랜 | 가격 |
|---------|------|
| 1시간 (60분) | ₩2,400 |
| 5시간 (300분) | ₩12,000 |
| 10시간 (600분) | ₩24,000 |

### 원가 분석 (분당 기준, 2026-04-14 확정)
| 항목 | 분당 원가 |
|------|---------|
| Groq Whisper Large v3 STT | ₩2.7 |
| Gemini 2.0 Flash | ₩0.5 |
| 인프라 (Pro 전환 후) | ₩0.5 내외 |
| 합계 | ≈ ₩3.7 |

### 마진 구조
- 종량제: 분당 ₩40 / 원가 ₩3.7 → **마진 90%**
- Pro: ₩59,000/월 / 최대 원가 ₩33,474 → **마진 43~99%** (평균 ~75%)
- Free: 월 60분 무료 제공 → **1인당 원가 ₩192/월** (베타 기간 임시)
  → 추후 광고 인프라 갖추면 "30초 광고 시청 → 10분 크레딧" 방식으로 전환

### Pro 전환 손익분기점
- 월 25시간(1,500분) 이상 사용 시 Pro가 종량제보다 유리
- Heavy/Ultra 유저는 자연스럽게 Pro로 이동

### 광고 수익 모델 (Phase 2)
- KR/AU/JP: 의사 대상 의약품 광고만 허용
- US/NZ: 환자 대상 광고도 허용
- 의사 대상 동영상 광고 CPM: ₩50,000~100,000 (일반 배너 대비 25~50배)
- 광고주: 제약사, 의료기기사

### 글로벌 광고 정책
- KR: 면허 필수 (복지부 API, 지금은 소프트검증), 의사 광고만
- JP: 면허 생략 (소프트), 의사 광고만
- US: 면허 생략 (소프트), 환자 광고 허용
- NZ: 면허 생략 (소프트), 환자 광고 허용
- AU: 면허 생략 (소프트), 의사 광고만
- CN: 보류 (GFW + 의료데이터 현지화 규제로 현재 단계에서 진입 불가)

## 현재 개발 상태

### [2026-04-14] 오늘 완료한 것
- verbalchart.com Coming Soon 페이지 제작 (다크그린 + 크림 디자인)
  - 파일 위치: GitHub survivor-med/verbalchart-landing (별도 레포)
  - Vercel verbalchart-landing 프로젝트로 배포
  - verbalchart.com 도메인 verbalchart → verbalchart-landing 프로젝트로 이전 (6개 도메인 일괄 이동)
- Supabase waitlist 테이블 생성 + 이메일 수집 연동 완료
  - anon key로 insert만 허용 (RLS 적용)
  - 중복 이메일 unique 제약
- 검색 노출 차단: <meta name="robots" content="noindex, nofollow" /> 적용
- middleware.ts Geo-IP 라우팅 완료
  - Vercel 자동 제공 x-vercel-ip-country 헤더 사용
  - 지원 국가: KR, JP, US, NZ, AU / 나머지 → INTL
  - vc-country 쿠키에 저장 (30일), 사용자 변경값 유지
- 국가별 로그인 UI 다국어 처리 완료
  - LoginForm.tsx: country prop 받아서 KR/JP/EN 3개 언어 분기
  - LoginPage: 서버 컴포넌트에서 쿠키 읽어 country 전달
  - 회원가입 탭 클릭 시 /signup으로 라우팅
- 회원가입 플로우 2단계 분리 완료
  - /signup → 1단계: 본인인증 (VerifyForm.tsx, UI만 — API 연동 대기)
  - /signup/account → 2단계: 계정 설정 (SignupAccountForm.tsx)
  - signUp 시 user_metadata에 country, verified: true 저장
- 본인인증 UI 구조 결정
  - KR: 포트원 휴대폰 본인인증 + 보건복지부 면허조회 API (스크래핑 API)
  - 현재: UI 틀만 (idle → pending → done 상태), 실API 연동은 사업자 등록 후
- 토스 결제 구조 설계 완료 (파일 작성 중)
  - app/api/payment/prepare/route.ts — orderId 생성
  - app/api/payment/confirm/route.ts — 토스 승인 + chargeCredits 호출
  - app/(app)/charge/page.tsx — 충전 UI 페이지
  - components/ui/ChargePanel.tsx — 플랜 선택 + 토스 SDK
  - CHARGE_PLANS: 60분 ₩2,400 / 300분 ₩12,000 / 600분 ₩24,000
- 비즈니스 모델 확정 (분당 ₩40, Pro ₩59,000, Free 광고 크레딧)

### 사업자 등록 후 해야 할 일 (21일 예창패 선정 발표 후)
1. 포트원 (portone.io) 사업자 계정 가입 → 본인인증 채널 생성 (KG이니시스 통합인증, 건당 40원)
2. 스크래핑 API (scraping.co.kr) 또는 CODEF (codef.io) 사업자 계정 가입 → 보건복지부 의사면허 조회 API 키 발급
3. 카카오 개발자센터 사업자 앱 등록 → 카카오 로그인 연동
4. 네이버 개발자센터 사업자 앱 등록 → 네이버 로그인 연동
5. 토스페이먼츠 사업자 계정 가입 → 실키 발급 (테스트키는 개인도 가능)
6. 상표권 등록 (VerbalChart, verbalchart.com)

### 이전에 완료된 것
- 랜딩페이지 KR + EN (/en) 배포 완료
- 다크그린 디자인 (OUR MODEL 투명한 설명, 종량제 계산기)
- 음성 → SOAP + KCD + DUR 생성 (작동 중)
- Supabase Auth + Google OAuth
- /lib/services 레이어 분리 완료
  - charting/transcription.ts (Groq 격리)
  - charting/soapGeneration.ts (Gemini 격리)
  - charting/kcdService.ts
  - charting/durService.ts
  - billing/creditService.ts
  - auth/licenseVerification.ts (소프트 검증)
- lib/hooks/useAudioInput.ts (플랫폼 교체 포인트)
- Supabase DB 전체 테이블 생성 완료
- Navbar 로그인 상태 반영
- /auth/signout/route.ts 추가
- SoapPanel.tsx replace 에러 수정

### 지금 당장 다음에 할 것 (Day 4~5)
- 토스 결제 파일 4개 GitHub 업로드 + package.json에 @tosspayments/payment-sdk 추가
- 잔여시간 UI 연동 (차팅 화면에 남은 크레딧 표시)
- 카카오/네이버 로그인 UI 틀 (사업자 등록 전이라 버튼만)

### 미구현 (TODO)
- 토스페이먼츠 실연동 (사업자 등록 후)
- PASS 본인인증 실연동 (사업자 등록 후)
- 카카오/네이버 소셜 로그인
- 광고 인프라 (제약사 광고주 유치 후) — Free 플랜 광고 크레딧 방식
- 마켓플레이스 (Phase 2)
- 익명화 파이프라인 + DP (Phase 3)
- 관리자 패널 (VPN 설정 후)
- 모바일앱 / 스마트워치 / 데스크톱앱

## 설계 원칙 (스파게티 방지)
1. 레이어: 컴포넌트 → API route → /lib/services → /lib/repositories → DB
2. API route는 얇게 (요청받고 service 호출하고 반환만)
3. 플랫폼 교체 포인트 4개:
   - hooks/useAudioInput.ts
   - lib/services/charting/transcription.ts
   - lib/services/auth/licenseVerification.ts
   - lib/services/billing/subscriptionService.ts (미구현)
4. 미구현 기능: 파일만 + TODO 주석
5. 환경변수로 기능 on/off
6. 단가/모델명 하드코딩 금지 → 상수 파일(lib/constants/pricing.ts)로 관리

## 중요한 결정들
- NextAuth 금지: RLS 충돌 이력
- Gemini 모델명 하드코딩 금지: deprecated 장애 이력
- 단가 하드코딩 금지: 가격 변동 대응 위해 lib/constants/pricing.ts로 관리
- 충전제: 전공의 등 간헐적 유저 배려
- 광고 무료 + 종량제 병행: OUR MODEL에 투명하게 공개
- 관리자 패널 완전 분리: VPN 없이 접근 불가
- China 진입 보류: GFW로 현재 스택 불가
- 일본 추가: 의료AI SaMD 규제상 문서화 보조도구는 의료기기 미해당 가능성 높음

## 전문과 목록 (회원가입에 추가 필요)
내과계열: 내과, 소아청소년과, 신경과, 정신건강의학과, 재활의학과, 가정의학과, 결핵과
외과계열: 외과, 정형외과, 신경외과, 흉부외과, 성형외과, 산부인과, 안과, 이비인후과, 비뇨의학과, 마취통증의학과
임상계열: 방사선종양학과, 영상의학과, 응급의학과, 직업환경의학과, 피부과, 핵의학과
기타계열: 병리과, 예방의학과, 진단검사의학과, 일반의

## 코딩 시 요청사항
- 코드 짜기 전에 구조 먼저 설명
- 새 파일은 어느 폴더에 왜 들어가는지 설명
- TODO 주석 달기
- 한 번에 너무 많이 짜지 말고 한 단계씩
- 비전공자라 GitHub 파일 올리는 방법도 같이 안내
