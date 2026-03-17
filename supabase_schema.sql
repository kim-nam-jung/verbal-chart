-- ================================================================
-- ChartMate DB 스키마 (Supabase Auth 기반 / service_role 미사용)
-- Supabase SQL Editor에서 실행하세요
-- ================================================================

-- ----------------------------------------------------------------
-- 1. 유저 프로필 테이블
--    Supabase Auth의 auth.users와 1:1 연결
--    비밀번호는 auth.users가 관리 → 여기선 저장 안 함
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT DEFAULT '',
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 신규 유저 가입 시 profiles 자동 생성 트리거
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ----------------------------------------------------------------
-- 2. RLS 정책 - profiles
-- ----------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 본인 프로필만 조회 가능
CREATE POLICY "본인 프로필 조회"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

-- 본인 프로필만 수정 가능
CREATE POLICY "본인 프로필 수정"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);


-- ----------------------------------------------------------------
-- 3. 진료 차트 테이블 (향후 확장용)
--    현재 MVP는 차트를 저장하지 않지만 구조 미리 준비
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.charts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transcript TEXT DEFAULT '',
  soap_note JSONB DEFAULT '{}',
  kcd_codes JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------
-- 4. RLS 정책 - charts
--    의사는 오직 자신의 차트만 읽고 쓸 수 있음
-- ----------------------------------------------------------------
ALTER TABLE public.charts ENABLE ROW LEVEL SECURITY;

-- 본인 차트만 조회
CREATE POLICY "본인 차트 조회"
  ON public.charts FOR SELECT
  USING (auth.uid() = user_id);

-- 본인 차트만 생성 (삽입 시 user_id가 자신의 UID와 일치해야 함)
CREATE POLICY "본인 차트 생성"
  ON public.charts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 본인 차트만 수정
CREATE POLICY "본인 차트 수정"
  ON public.charts FOR UPDATE
  USING (auth.uid() = user_id);

-- 본인 차트만 삭제
CREATE POLICY "본인 차트 삭제"
  ON public.charts FOR DELETE
  USING (auth.uid() = user_id);


-- ----------------------------------------------------------------
-- 5. DUR 약물 데이터 테이블 (공개 읽기 / 쓰기 차단)
--    GitHub Actions로 주기적 sync, 유저는 읽기만 가능
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dur_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  drug_a TEXT NOT NULL,
  drug_b TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('high', 'medium', 'low')),
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.dur_interactions ENABLE ROW LEVEL SECURITY;

-- 로그인한 유저는 DUR 데이터 읽기 가능 (쓰기는 service_role만 가능)
CREATE POLICY "DUR 읽기 허용"
  ON public.dur_interactions FOR SELECT
  TO authenticated
  USING (true);
