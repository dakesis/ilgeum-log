import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/** GET /api/posts/[id] → 포스팅 단건 조회 (book + profile 포함) */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data: post, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !post) {
    return NextResponse.json({ error: '포스팅을 찾을 수 없어요' }, { status: 404 });
  }

  const [{ data: profile }, { data: book }] = await Promise.all([
    supabase.from('profiles').select('id, nickname, avatar_url').eq('id', post.user_id).single(),
    supabase.from('books').select('isbn, title, author, publisher, cover_url, published_at').eq('isbn', post.book_isbn).single(),
  ]);

  return NextResponse.json({ post: { ...post, profiles: profile ?? null, books: book ?? null } });
}
