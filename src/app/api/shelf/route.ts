import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserFromRequest } from '@/lib/auth';

/** GET /api/shelf → 로그인한 유저의 내서재
 *  ?isbn=... → 특정 책 하나의 shelf 상태만 반환
 */
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const isbn = request.nextUrl.searchParams.get('isbn');
  if (isbn) {
    const { data, error } = await supabase
      .from('shelf_books').select('*').eq('user_id', user.id).eq('isbn', isbn).single();
    if (error && error.code !== 'PGRST116') {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ shelfItem: data ?? null });
  }

  // FK 없이 두 단계로 조회 후 병합
  const { data: shelfData, error } = await supabase
    .from('shelf_books')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!shelfData?.length) return NextResponse.json({ shelf: [] });

  const isbns = shelfData.map((s: { isbn: string }) => s.isbn);
  const { data: booksData } = await supabase
    .from('books')
    .select('isbn, title, author, publisher, cover_url, published_at')
    .in('isbn', isbns);

  const booksMap = Object.fromEntries(
    (booksData ?? []).map((b: { isbn: string }) => [b.isbn, b])
  );
  const shelf = shelfData.map((s: { isbn: string }) => ({ ...s, books: booksMap[s.isbn] ?? null }));

  return NextResponse.json({ shelf });
}

/** POST /api/shelf → 내서재에 책 추가 또는 읽기 상태 업데이트 */
export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  const body = await request.json();
  const { book, readStatus, memo } = body;

  if (!book?.isbn) return NextResponse.json({ error: 'ISBN이 필요합니다' }, { status: 400 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  await supabase.from('books').upsert({
    isbn: book.isbn,
    title: book.title,
    author: book.author,
    publisher: book.publisher ?? null,
    published_at: book.publishedAt ?? null,
    cover_url: book.coverUrl ?? null,
  }, { onConflict: 'isbn' });

  const { data, error } = await supabase
    .from('shelf_books')
    .upsert({
      user_id: user.id,
      isbn: book.isbn,
      read_status: readStatus ?? '읽는 중',
      memo: memo ?? null,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,isbn' })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ shelf: data });
}

/** PUT /api/shelf → 메모 또는 읽기 상태만 업데이트 */
export async function PUT(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  const body = await request.json();
  const { isbn, readStatus, memo } = body;

  if (!isbn) return NextResponse.json({ error: 'ISBN이 필요합니다' }, { status: 400 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const updateData: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (readStatus !== undefined) updateData.read_status = readStatus;
  if (memo !== undefined) updateData.memo = memo;

  const { data, error } = await supabase
    .from('shelf_books')
    .update(updateData)
    .eq('user_id', user.id)
    .eq('isbn', isbn)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ shelf: data });
}
