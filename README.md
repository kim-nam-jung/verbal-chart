# ChartMate MVP

AI 기반 의료 차팅 자동화 — 실시간 STT + SOAP 자동 생성 + DUR + KCD

## 기술 스택
- **Next.js 14** (App Router)
- **NextAuth.js** — 구글/카카오/네이버/이메일 로그인
- **Supabase** — 의사 계정 DB (환자 데이터 저장 없음)
- **Groq Whisper** — 한국어 STT
- **Gemini 2.0 Flash** — SOAP 노트 + KCD 코드 생성
- **식약처 DUR API** — 약물 상호작용 경고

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

### 1. Groq (STT - 무료)
https://console.groq.com → API Keys → Create

### 2. Gemini (무료)
https://aistudio.google.com/app/apikey → Create API Key

### 3. Supabase (무료)
https://supabase.com → New Project → Settings → API
- `supabase_schema.sql` 내용을 SQL Editor에서 실행

### 4. Google OAuth
https://console.cloud.google.com → API & Services → Credentials
→ OAuth 2.0 클라이언트 ID 생성
→ 승인된 리디렉션 URI: `http://localhost:3000/api/auth/callback/google`

### 5. 카카오 OAuth
https://developers.kakao.com → 내 애플리케이션 → 앱 추가
→ 카카오 로그인 활성화
→ Redirect URI: `http://localhost:3000/api/auth/callback/kakao`

### 6. 네이버 OAuth
https://developers.naver.com → Application → 애플리케이션 등록
→ Callback URL: `http://localhost:3000/api/auth/callback/naver`

### 7. Formspree (문의 폼 - 무료)
https://formspree.io → New Form → Form ID 복사

### 8. NEXTAUTH_SECRET 생성
```bash
openssl rand -base64 32
```

## Vercel 배포

1. GitHub에 push
2. vercel.com → New Project → GitHub 레포 선택
3. Environment Variables에 `.env.local` 내용 전부 입력
4. Deploy

> Vercel 배포 후 각 OAuth 앱의 Redirect URI를
> `https://your-domain.vercel.app/api/auth/callback/[provider]` 로 추가하세요.

## 폴더 구조

```
app/
  api/
    auth/[...nextauth]/   # NextAuth (구글/카카오/네이버/이메일)
    transcribe/           # Groq Whisper STT
    soap/                 # Gemini SOAP 생성
    dur/                  # 식약처 DUR API
    kcd/                  # Gemini KCD 코드 추천
    contact/              # Formspree 문의 폼
  (auth)/login/           # 로그인 페이지
  (app)/chart/            # 차팅 페이지 (로그인 필요)
  page.tsx                # 랜딩 페이지

components/
  landing/                # 랜딩페이지 섹션들
  chart/
    ChartRoom.tsx         # 메인 차팅 UI (3단 레이아웃)
    TranscriptPanel.tsx   # 좌 25% — 실시간 전사
    SoapPanel.tsx         # 중 50% — SOAP 노트 + 법적 강조
    DecisionPanel.tsx     # 우 25% — KCD + DUR
    ChartHeader.tsx       # 상단 헤더 + 단축키
  ui/
    LoginForm.tsx         # 소셜 + 이메일 로그인 폼

lib/
  adaptiveDebounce.ts     # 적응형 디바운스 (핵심 특허 기술)
```

## 환자 데이터 보안 정책
- **진료 중 대화는 어디에도 저장되지 않습니다**
- 브라우저 탭을 닫으면 모든 내용이 소멸합니다
- 저장되는 것: 의사 계정 정보(이메일, 이름)만
- STT/LLM 처리 시 Groq/Gemini 서버를 경유하나 저장은 안 됩니다
  (상용화 시 데이터 처리 계약서 확인 필요)
