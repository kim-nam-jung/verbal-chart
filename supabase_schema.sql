-- Supabase에서 아래 SQL을 실행하세요 (SQL Editor)
-- 의사 계정 테이블 (환자 데이터는 저장하지 않습니다)

CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  name TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security 활성화
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "본인 계정만 조회 가능"
  ON users FOR SELECT USING (auth.uid() = id);
