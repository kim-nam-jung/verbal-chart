# ChartMate — NextAuth → Supabase Auth 마이그레이션 체크리스트

## ✅ 코드 변경 완료 (이미 적용됨)

### 🗑️ 삭제된 파일
- [x] `app/api/auth/[...nextauth]/route.ts`
- [x] `lib/auth.ts`

### 🆕 새로 생성된 파일
- [x] `lib/supabase/client.ts` — 브라우저용 클라이언트
- [x] `lib/supabase/server.ts` — 서버용 클라이언트
- [x] `middleware.ts` — 미인증 접근 차단 + 세션 갱신
- [x] `app/auth/callback/route.ts` — Google OAuth 콜백 처리

### ✏️ 수정된 파일
- [x] `package.json` — next-auth, bcryptjs 제거 / @supabase/ssr 추가
- [x] `components/ui/LoginForm.tsx` — Supabase Auth로 교체
- [x] `components/chart/ChartHeader.tsx` — supabase.auth.signOut()으로 교체
- [x] `app/(app)/chart/page.tsx` — getServerSession → supabase.auth.getUser()
- [x] `app/providers.tsx` — SessionProvider 제거
- [x] `supabase_schema.sql` — RLS 정책 완성
- [x] `.env.local.example` — NextAuth 변수 제거

---

## 🔧 배포 전 직접 해야 할 작업

### Step 1. Supabase SQL 실행
Supabase 대시보드 → SQL Editor → `supabase_schema.sql` 전체 복붙 후 실행

### Step 2. Supabase Google OAuth 설정
Supabase 대시보드 → Authentication → Providers → Google
- Google Client ID 입력
- Google Client Secret 입력
- Authorized redirect URI를 Google Cloud Console에 추가:
  `https://your-project.supabase.co/auth/v1/callback`

### Step 3. Vercel 환경변수 설정
Vercel → Settings → Environment Variables에서 추가:
```
NEXT_PUBLIC_SUPABASE_URL      = https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
GROQ_API_KEY                  = ...
GEMINI_API_KEY                = ...
NEXT_PUBLIC_FORMSPREE_ID      = ...
```
⚠️ NEXTAUTH_SECRET, NEXTAUTH_URL, service_role_key 는 삭제

### Step 4. npm install 실행
로컬에서:
```bash
npm install
```
next-auth, bcryptjs가 제거되고 @supabase/ssr이 설치됨

### Step 5. GitHub push → Vercel 자동 배포
```bash
git add .
git commit -m "feat: NextAuth 제거, Supabase Auth로 마이그레이션"
git push
```

---

## 🔒 보안 원칙 적용 현황

| 원칙 | 상태 | 설명 |
|------|------|------|
| NextAuth 완전 제거 | ✅ | 관련 파일·패키지 전부 삭제 |
| service_role_key 미사용 | ✅ | anon_key + 유저 세션으로만 접근 |
| RLS 철저 적용 | ✅ | profiles·charts 모두 auth.uid() 기반 통제 |
| 미들웨어 보안 | ✅ | /chart 접근 시 세션 검증 후 리다이렉트 |
| 비밀번호 직접 저장 안 함 | ✅ | Supabase Auth가 bcrypt로 내부 처리 |

---

## 📌 카카오·네이버 로그인 (추후 추가)
Supabase는 카카오·네이버 공식 지원 안 함.
추후 `app/api/auth/kakao/route.ts` 방식으로 커스텀 OAuth 구현 예정.
