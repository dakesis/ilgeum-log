import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserFromRequest } from '@/lib/auth';

/** profiles 닉네임/아바타 병합 헬퍼 */
async function attachProfiles(supabase: any, posts: any[]) {
  if (!posts.length) return posts;
  const userIds = [...new Set(posts.map((p: any) => p.user_id))];
  const { data: profilesData } = await supabase
    .from('profiles')
    .select('id, nickname, avatar_url')
    .in('id', userIds);
  const pm: Record<string, any> = {};
  for (const p of (profilesData ?? [])) pm[p.id] = p;
  return posts.map((p: any) => ({ ...p, profiles: pm[p.user_id] ?? null }));
}

/** GET /api/posts → 포스팅 목록 조회
 *  ?isbn=...    → 특정 책의 공개 포스팅
 *  ?userId=...  → 특정 유저의 포스팅
 *  (없음)       → 최신 공개 포스팅 전체 (최대 50건)
 */
export async function GET(request: NextRequest) {
  const isbn = request.nextUrl.searchParams.get('isbn');
  const userId = request.nextUrl.searchParams.get('userId');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  if (isbn) {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('book_isbn', isbn)
      .eq('is_public', true)
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const posts = await attachProfiles(supabase, data ?? []);
    return NextResponse.json({ posts });
  }

  if (userId) {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // books 메타 병합
    const isbns = [...new Set((data ?? []).map((p: any) => p.book_isbn).filter(Boolean))];
    let booksMap: Record<string, any> = {};
    if (isbns.length) {
      const { data: booksData } = await supabase
        .from('books')
        .select('isbn, title, author, cover_url')
        .in('isbn', isbns);
      for (const b of (booksData ?? [])) booksMap[b.isbn] = b;
    }
    const posts = (data ?? []).map((p: any) => ({ ...p, books: booksMap[p.book_isbn] ?? null }));
    return NextResponse.json({ posts });
  }

  // 전체 공개 포스팅 (최신순, 최대 50건)
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const posts = await attachProfiles(supabase, data ?? []);
  return NextResponse.json({ posts });
}

/** POST /api/posts → 포스팅/메모 저장 */
export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  const body = await request.json();
  const { book, postType, content, title, rating, readStatus, tags, isSpoiler, isPublic } = body;

  if (!book?.isbn || !content) {
    return NextResponse.json({ error: '필수 항목이 누락되었습니다' }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  // 책 정보 upsert
  await supabase.from('books').upsert({
    isbn: book.isbn,
    title: book.title,
    author: book.author,
    publisher: book.publisher ?? null,
    published_at: book.publishedAt ?? null,
    cover_url: book.coverUrl ?? null,
    description: book.description ?? null,
  }, { onConflict: 'isbn' });

  // 이 책의 첫 번째 포스팅인지 확인
  const { count } = await supabase
    .from('posts')
    .select('id', { count: 'exact', head: true })
    .eq('book_isbn', book.isbn)
    .eq('post_type', 'posting');

  const isFirstReader = (count ?? 0) === 0 && postType === 'posting';

  // 포스팅 저장
  const { data, error } = await supabase
    .from('posts')
    .insert({
      user_id: user.id,
      book_isbn: book.isbn,
      post_type: postType,
      content,
      title: title ?? null,
      rating: postType === 'posting' ? (rating ?? null) : null,
      read_status: readStatus ?? '다 읽음',
      tags: tags ?? [],
      is_spoiler: isSpoiler ?? false,
      is_public: isPublic ?? true,
      is_first_reader: isFirstReader,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 내서재에도 자동 추가/업데이트
  await supabase.from('shelf_books').upsert({
    user_id: user.id,
    isbn: book.isbn,
    read_status: readStatus ?? '다 읽음',
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,isbn' });

  return NextResponse.json({ post: data, isFirstReader });
}
