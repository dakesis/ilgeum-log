-- ============================================================
-- 카카오 커스텀 로그인용 스키마 수정
-- Supabase SQL Editor에서 실행하세요
--
-- 이유: 기존 schema.sql은 Supabase Auth(UUID) 기반이지만
--       현재 앱은 카카오 ID(숫자 문자열)를 직접 사용하므로
--       user_id 타입 불일치 → FK 위반 에러 발생
-- ============================================================

-- ① 기존 테이블 제거 (의존성 순서대로)
DROP TABLE IF EXISTS public.discussions  CASCADE;
DROP TABLE IF EXISTS public.shelf_books  CASCADE;
DROP TABLE IF EXISTS public.badges       CASCADE;
DROP TABLE IF EXISTS public.posts        CASCADE;
DROP TABLE IF EXISTS public.profiles     CASCADE;

-- ② profiles: id를 text로 변경 (카카오 숫자 ID 저장)
CREATE TABLE public.profiles (
  id          text        PRIMARY KEY,         -- 카카오 user ID
  nickname    text        NOT NULL DEFAULT '독자',
  avatar_url  text,
  bio         text        DEFAULT '',
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_all" ON public.profiles FOR ALL USING (true) WITH CHECK (true);

-- ③ posts: user_id를 text로 변경
CREATE TABLE public.posts (
  id              uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         text        NOT NULL,
  book_isbn       text,
  post_type       text        NOT NULL DEFAULT 'posting'
                              CHECK (post_type IN ('posting', 'memo')),
  title           text,
  content         text        NOT NULL,
  rating          smallint    CHECK (rating BETWEEN 1 AND 5),
  read_status     text        NOT NULL DEFAULT '다 읽음'
                              CHECK (read_status IN ('읽는 중', '다 읽음', '여러번 읽음')),
  tags            text[]      DEFAULT '{}',
  is_spoiler      boolean     DEFAULT false,
  is_public       boolean     DEFAULT true,
  is_first_reader boolean     DEFAULT false,
  like_count      integer     DEFAULT 0,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "posts_all" ON public.posts FOR ALL USING (true) WITH CHECK (true);

-- ④ shelf_books: user_id를 text로 변경
CREATE TABLE public.shelf_books (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     text        NOT NULL,
  isbn        text        NOT NULL,
  read_status text        NOT NULL DEFAULT '읽는 중'
                          CHECK (read_status IN ('읽는 중', '다 읽음', '여러번 읽음')),
  memo        text        DEFAULT '',
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now(),
  UNIQUE (user_id, isbn)
);
ALTER TABLE public.shelf_books ENABLE ROW LEVEL SECURITY;
CREATE POLICY "shelf_books_all" ON public.shelf_books FOR ALL USING (true) WITH CHECK (true);

-- ⑤ discussions: user_id를 text로 변경
CREATE TABLE public.discussions (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     text        NOT NULL,
  isbn        text        NOT NULL,
  parent_id   uuid        REFERENCES public.discussions(id) ON DELETE CASCADE,
  content     text        NOT NULL,
  is_spoiler  boolean     DEFAULT false,
  read_status text,
  like_count  integer     DEFAULT 0,
  created_at  timestamptz DEFAULT now()
);
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "discussions_all" ON public.discussions FOR ALL USING (true) WITH CHECK (true);

-- ⑥ badges: user_id를 text로 변경
CREATE TABLE public.badges (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     text        NOT NULL,
  book_isbn   text,
  badge_type  text        NOT NULL CHECK (badge_type IN ('1st', 'early', 'reader')),
  earned_at   timestamptz DEFAULT now(),
  UNIQUE (user_id, book_isbn, badge_type)
);
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "badges_all" ON public.badges FOR ALL USING (true) WITH CHECK (true);

-- ⑦ books RLS 수정 (anon 키로도 upsert 가능하게)
DROP POLICY IF EXISTS "books_insert_auth" ON public.books;
CREATE POLICY "books_insert_all" ON public.books FOR INSERT WITH CHECK (true);
CREATE POLICY "books_update_all" ON public.books FOR UPDATE USING (true);

-- ⑧ 인덱스
CREATE INDEX IF NOT EXISTS posts_user_id_idx     ON public.posts (user_id);
CREATE INDEX IF NOT EXISTS posts_book_isbn_idx   ON public.posts (book_isbn);
CREATE INDEX IF NOT EXISTS posts_created_at_idx  ON public.posts (created_at DESC);
CREATE INDEX IF NOT EXISTS posts_is_public_idx   ON public.posts (is_public);
CREATE INDEX IF NOT EXISTS shelf_user_idx        ON public.shelf_books (user_id);
CREATE INDEX IF NOT EXISTS discussions_isbn_idx  ON public.discussions (isbn);
