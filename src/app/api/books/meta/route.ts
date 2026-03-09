import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/** GET /api/books/meta?isbns=isbn1,isbn2,... → 책 메타데이터 조회 */
export async function GET(request: NextRequest) {
  const isbnsParam = request.nextUrl.searchParams.get('isbns');
  if (!isbnsParam) return NextResponse.json({ books: [] });

  const isbns = isbnsParam.split(',').filter(Boolean);
  if (!isbns.length) return NextResponse.json({ books: [] });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data, error } = await supabase
    .from('books')
    .select('isbn, title, author, cover_url')
    .in('isbn', isbns);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ books: data ?? [] });
}
