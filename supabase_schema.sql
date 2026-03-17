-- Supabase에서 아래 SQL을 실행하세요 (SQL Editor)
-- 의사 계정 테이블 (환자 데이터는 저장하지 않습니다)

CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,           -- 소셜 로그인은 null
  name TEXT DEFAULT '',
  provider TEXT DEFAULT 'email', -- 'email' | 'google' | 'kakao' | 'naver'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ✅ Fix 3: RLS 정책 수정
-- 기존 정책은 auth.uid() 기반이라 NextAuth(서버 service_role)에서 항상 차단되었음
-- service_role key로만 서버에서 접근하므로 RLS는 외부 직접 접근 차단 용도로만 사용

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 기존 정책 삭제 후 재생성 (이미 있는 경우 대비)
DROP POLICY IF EXISTS "본인 계정만 조회 가능" ON users;
DROP POLICY IF EXISTS "서비스에서 관리" ON users;

-- 외부(브라우저)에서 직접 Supabase API 호출 차단
-- 서버(service_role)에서만 접근 가능하도록 설정
-- service_role은 RLS를 자동 우회하므로 별도 정책 불필요
-- 아래는 anon / authenticated 역할의 직접 접근을 모두 차단
CREATE POLICY "직접 접근 차단"
  ON users FOR ALL
  USING (false);
