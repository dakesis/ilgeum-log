-- ============================================================
-- 읽음-로그 (ILGEUM-LOG) DB 스키마
-- Supabase SQL Editor에 전체 복사 후 실행
-- ============================================================

-- ── 1. profiles (유저 프로필) ────────────────────────────────
create table public.profiles (
  id          uuid references auth.users(id) on delete cascade primary key,
  nickname    text        not null,
  avatar_url  text,
  bio         text        default '',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ── 2. books (도서 정보, 카카오 API 캐시) ────────────────────
create table public.books (
  isbn        text primary key,
  title       text        not null,
  author      text        not null,
  publisher   text,
  published_at text,
  cover_url   text,
  genre       text,
  description text,
  created_at  timestamptz default now()
);

-- ── 3. logs (독서 로그) ──────────────────────────────────────
create table public.logs (
  id              uuid        default gen_random_uuid() primary key,
  user_id         uuid        references public.profiles(id) on delete cascade not null,
  book_isbn       text        references public.books(isbn) not null,
  rating          smallint    not null check (rating between 1 and 5),
  content         text        not null,
  read_status     text        not null default '읽음'
                              check (read_status in ('읽음', '읽는 중', '읽고 싶음')),
  is_spoiler      boolean     default false,
  is_first_reader boolean     default false,
  likes_count     integer     default 0,
  comments_count  integer     default 0,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ── 4. comments (로그 댓글) ──────────────────────────────────
create table public.comments (
  id         uuid        default gen_random_uuid() primary key,
  log_id     uuid        references public.logs(id) on delete cascade not null,
  user_id    uuid        references public.profiles(id) on delete cascade not null,
  content    text        not null,
  created_at timestamptz default now()
);

-- ── 5. likes (공감해요) ──────────────────────────────────────
create table public.likes (
  log_id     uuid        references public.logs(id) on delete cascade not null,
  user_id    uuid        references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (log_id, user_id)
);

-- ── 6. bookmarks (담아두기) ──────────────────────────────────
create table public.bookmarks (
  book_isbn  text        references public.books(isbn) not null,
  user_id    uuid        references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  primary key (book_isbn, user_id)
);

-- ── 7. badges (1st Reader, Early Bird 등) ───────────────────
create table public.badges (
  id         uuid        default gen_random_uuid() primary key,
  user_id    uuid        references public.profiles(id) on delete cascade not null,
  book_isbn  text        references public.books(isbn) not null,
  badge_type text        not null check (badge_type in ('1st', 'early', 'reader')),
  earned_at  timestamptz default now(),
  unique (user_id, book_isbn, badge_type)
);

-- ── 8. tags (태그 목록) ──────────────────────────────────────
create table public.tags (
  id   uuid default gen_random_uuid() primary key,
  name text not null unique
);

-- ── 9. log_tags (로그-태그 연결) ─────────────────────────────
create table public.log_tags (
  log_id uuid references public.logs(id) on delete cascade not null,
  tag_id uuid references public.tags(id) on delete cascade not null,
  primary key (log_id, tag_id)
);

-- ── 10. saved_quotes (담아간 문장) ───────────────────────────
create table public.saved_quotes (
  id         uuid        default gen_random_uuid() primary key,
  user_id    uuid        references public.profiles(id) on delete cascade not null,
  log_id     uuid        references public.logs(id) on delete cascade not null,
  quote      text        not null,
  created_at timestamptz default now()
);


-- ============================================================
-- RLS (Row Level Security) 활성화
-- ============================================================
alter table public.profiles     enable row level security;
alter table public.books        enable row level security;
alter table public.logs         enable row level security;
alter table public.comments     enable row level security;
alter table public.likes        enable row level security;
alter table public.bookmarks    enable row level security;
alter table public.badges       enable row level security;
alter table public.tags         enable row level security;
alter table public.log_tags     enable row level security;
alter table public.saved_quotes enable row level security;


-- ============================================================
-- RLS 정책
-- ============================================================

-- profiles
create policy "profiles_select_all"  on public.profiles for select using (true);
create policy "profiles_insert_own"  on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own"  on public.profiles for update using (auth.uid() = id);

-- books (누구나 읽기, 로그인 시 등록 가능)
create policy "books_select_all"     on public.books for select using (true);
create policy "books_insert_auth"    on public.books for insert with check (auth.role() = 'authenticated');

-- logs (누구나 읽기, 본인만 쓰기/수정/삭제)
create policy "logs_select_all"      on public.logs for select using (true);
create policy "logs_insert_own"      on public.logs for insert with check (auth.uid() = user_id);
create policy "logs_update_own"      on public.logs for update using (auth.uid() = user_id);
create policy "logs_delete_own"      on public.logs for delete using (auth.uid() = user_id);

-- comments
create policy "comments_select_all"  on public.comments for select using (true);
create policy "comments_insert_own"  on public.comments for insert with check (auth.uid() = user_id);
create policy "comments_delete_own"  on public.comments for delete using (auth.uid() = user_id);

-- likes
create policy "likes_select_all"     on public.likes for select using (true);
create policy "likes_insert_own"     on public.likes for insert with check (auth.uid() = user_id);
create policy "likes_delete_own"     on public.likes for delete using (auth.uid() = user_id);

-- bookmarks (본인만 읽기/쓰기)
create policy "bookmarks_select_own" on public.bookmarks for select using (auth.uid() = user_id);
create policy "bookmarks_insert_own" on public.bookmarks for insert with check (auth.uid() = user_id);
create policy "bookmarks_delete_own" on public.bookmarks for delete using (auth.uid() = user_id);

-- badges (누구나 읽기, 시스템이 부여)
create policy "badges_select_all"    on public.badges for select using (true);

-- tags
create policy "tags_select_all"      on public.tags for select using (true);
create policy "tags_insert_auth"     on public.tags for insert with check (auth.role() = 'authenticated');

-- log_tags
create policy "log_tags_select_all"  on public.log_tags for select using (true);
create policy "log_tags_insert_own"  on public.log_tags for insert with check (
  auth.uid() = (select user_id from public.logs where id = log_id)
);

-- saved_quotes (본인만)
create policy "quotes_select_own"    on public.saved_quotes for select using (auth.uid() = user_id);
create policy "quotes_insert_own"    on public.saved_quotes for insert with check (auth.uid() = user_id);
create policy "quotes_delete_own"    on public.saved_quotes for delete using (auth.uid() = user_id);


-- ============================================================
-- 트리거 함수
-- ============================================================

-- ① 회원가입 시 자동으로 profiles 레코드 생성
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nickname, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'nickname',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1),
      '독자'
    ),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ② likes 변화 시 likes_count 자동 갱신
create or replace function public.update_likes_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.logs set likes_count = likes_count + 1 where id = NEW.log_id;
  elsif TG_OP = 'DELETE' then
    update public.logs set likes_count = greatest(likes_count - 1, 0) where id = OLD.log_id;
  end if;
  return null;
end;
$$ language plpgsql security definer;

create trigger on_like_change
  after insert or delete on public.likes
  for each row execute procedure public.update_likes_count();


-- ③ comments 변화 시 comments_count 자동 갱신
create or replace function public.update_comments_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.logs set comments_count = comments_count + 1 where id = NEW.log_id;
  elsif TG_OP = 'DELETE' then
    update public.logs set comments_count = greatest(comments_count - 1, 0) where id = OLD.log_id;
  end if;
  return null;
end;
$$ language plpgsql security definer;

create trigger on_comment_change
  after insert or delete on public.comments
  for each row execute procedure public.update_comments_count();


-- ④ 1st Reader 뱃지 자동 부여
create or replace function public.check_first_reader()
returns trigger as $$
declare
  existing_count integer;
begin
  select count(*) into existing_count
  from public.logs
  where book_isbn = NEW.book_isbn
    and id != NEW.id;

  if existing_count = 0 then
    -- 이 책의 첫 번째 로그!
    update public.logs set is_first_reader = true where id = NEW.id;

    insert into public.badges (user_id, book_isbn, badge_type)
    values (NEW.user_id, NEW.book_isbn, '1st')
    on conflict do nothing;
  end if;

  return NEW;
end;
$$ language plpgsql security definer;

create trigger on_log_insert_first_reader
  after insert on public.logs
  for each row execute procedure public.check_first_reader();


-- ============================================================
-- 인덱스 (성능 최적화)
-- ============================================================
create index logs_book_isbn_idx   on public.logs (book_isbn);
create index logs_user_id_idx     on public.logs (user_id);
create index logs_created_at_idx  on public.logs (created_at desc);
create index comments_log_id_idx  on public.comments (log_id);
create index likes_log_id_idx     on public.likes (log_id);
create index bookmarks_user_idx   on public.bookmarks (user_id);
create index badges_user_id_idx   on public.badges (user_id);
