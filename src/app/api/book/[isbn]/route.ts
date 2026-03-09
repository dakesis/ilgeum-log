import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/** GET /api/book/[isbn] → DB 조회 후 없으면 카카오 API fallback */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ isbn: string }> }
) {
  const { isbn } = await params;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data: book } = await supabase
    .from('books')
    .select('*')
    .eq('isbn', isbn)
    .single();

  const getStats = async () => {
    const [{ count: postCount }, { count: readerCount }] = await Promise.all([
      supabase.from('posts').select('id', { count: 'exact', head: true }).eq('book_isbn', isbn).eq('is_public', true),
      supabase.from('shelf_books').select('id', { count: 'exact', head: true }).eq('isbn', isbn),
    ]);
    const { data: ratings } = await supabase
      .from('posts').select('rating').eq('book_isbn', isbn).not('rating', 'is', null);
    const avgRating = ratings?.length
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? (ratings.reduce((s: number, p: any) => s + (p.rating ?? 0), 0) / ratings.length).toFixed(1)
      : null;
    return { postCount: postCount ?? 0, readerCount: readerCount ?? 0, avgRating };
  };

  if (book) {
    return NextResponse.json({ book: { ...book, ...(await getStats()) } });
  }

  // 카카오 책 검색 API fallback
  const key = process.env.KAKAO_REST_API_KEY;
  if (key && !key.includes('여기에')) {
    try {
      const res = await fetch(
        `https://dapi.kakao.com/v3/search/book?target=isbn&query=${encodeURIComponent(isbn)}`,
        { headers: { Authorization: `KakaoAK ${key}` } }
      );
      if (res.ok) {
        const data = await res.json();
        const doc = data.documents?.[0];
        if (doc) {
          const isbns = (doc.isbn as string).split(' ').filter(Boolean);
          const pi = isbns.find((i: string) => i === isbn) ?? isbns[0] ?? isbn;
          return NextResponse.json({
            book: {
              isbn: pi,
              title: doc.title,
              author: (doc.authors as string[])?.join(', ') ?? '',
              publisher: doc.publisher ?? null,
              published_at: (doc.datetime as string)?.slice(0, 10) ?? null,
              cover_url: doc.thumbnail ?? null,
              description: doc.contents ?? null,
              postCount: 0,
              readerCount: 0,
              avgRating: null,
            },
          });
        }
      }
    } catch { /* fall through */ }
  }

  return NextResponse.json({ error: '책을 찾을 수 없어요' }, { status: 404 });
}
