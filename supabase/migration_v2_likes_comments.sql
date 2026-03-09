-- ============================================================
-- Migration v2: post_comments + likes 테이블 추가
-- Supabase Dashboard > SQL Editor 에서 실행하세요
-- ============================================================

-- 1. 포스팅 댓글 테이블
CREATE TABLE IF NOT EXISTS post_comments (
  id          uuid    DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id     uuid    NOT NULL,
  user_id     text    NOT NULL,
  parent_id   uuid    REFERENCES post_comments(id) ON DELETE CASCADE,
  content     text    NOT NULL,
  is_spoiler  boolean DEFAULT false,
  like_count  int     DEFAULT 0,
  created_at  timestamptz DEFAULT now()
);

-- 2. 좋아요 테이블 (중복 방지 UNIQUE)
CREATE TABLE IF NOT EXISTS likes (
  id          uuid    DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     text    NOT NULL,
  target_type text    NOT NULL CHECK (target_type IN ('post', 'discussion', 'post_comment')),
  target_id   text    NOT NULL,
  created_at  timestamptz DEFAULT now(),
  UNIQUE(user_id, target_type, target_id)
);

-- 3. RLS 비활성화 (카카오 인증은 API 레이어에서 처리)
ALTER TABLE post_comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE likes DISABLE ROW LEVEL SECURITY;

-- 완료!
