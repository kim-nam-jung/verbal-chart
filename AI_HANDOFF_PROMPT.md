# VerbalChart — AI 인계용 프롬프트
# 새 Claude 대화창을 열 때 이 내용을 첫 메시지로 붙여넣으세요.
# 최종 업데이트: 2026-04-14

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

## 비즈니스 모델 (확정)
- FREE (광고 포함) — 의약 전문 광고 기반 무료
- 종량제 — 분당 ₩60, 광고 없음, 선충전 후사용
- Enterprise — 의원 단위 계약, 문의
- 글로벌: KR/AU → 의사 대상 광고만, US/NZ → 환자 광고도 허용

## 국가별 설정 (확정)
- KR: 면허 필수 (복지부 API, 지금은 소프트검증), 의사 광고만
- JP: 면허 생략 (소프트), 의사 광고만 (2026-04-14 추가)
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
  - 회원가입 탭 클릭 시 /signup으로 라우팅 (기존 탭 내 처리 → 페이지 분리)
- 회원가입 플로우 2단계 분리 완료
  - /signup → 1단계: 본인인증 (VerifyForm.tsx, UI만 — API 연동 대기)
  - /signup/account → 2단계: 계정 설정 (SignupAccountForm.tsx)
  - 진행 단계 표시 UI (스텝 인디케이터)
  - signUp 시 user_metadata에 country, verified: true 저장
- 본인인증 UI 구조 결정
  - KR: 포트원 휴대폰 본인인증 + 보건복지부 면허조회 API (스크래핑 API)
  - 플로우: 휴대폰 인증 → 이름+생년월일+전화번호 반환 → 면허조회 → 의사 확인 → 가입
  - 현재: UI 틀만 (idle → pending → done 상태), 실API 연동은 사업자 등록 후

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
- Navbar 로그인 상태 반영 (로그인시 "차팅 시작" + "로그아웃")
- /auth/signout/route.ts 추가
- SoapPanel.tsx replace 에러 수정

### 지금 당장 다음에 할 것 (Day 4~5)
- 카카오/네이버 로그인 UI (개발 계정, 사업자 등록 전이라 UI 틀만)
- 토스 테스트키로 충전 결제 구조 완성
- 잔여시간 UI 연동

### 미구현 (TODO)
- 토스페이먼츠 실연동 (사업자 등록 후)
- PASS 본인인증 실연동 (사업자 등록 후)
- 카카오/네이버 소셜 로그인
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

## 중요한 결정들
- NextAuth 금지: RLS 충돌 이력
- Gemini 모델명 하드코딩 금지: deprecated 장애 이력
- 충전제: 전공의 등 간헐적 유저 배려
- 광고 무료 + 종량제 병행: OUR MODEL에 투명하게 공개
- 관리자 패널 완전 분리: VPN 없이 접근 불가
- China 진입 보류: GFW로 현재 스택(Vercel/Supabase/Google Fonts) 불가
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
