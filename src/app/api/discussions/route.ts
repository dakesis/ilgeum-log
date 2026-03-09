import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserFromRequest } from '@/lib/auth';

/** profiles 두 단계 병합 헬퍼 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function attachProfiles(supabase: any, items: any[]) {
  if (!items.length) return items;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ids = [...new Set(items.map((i: any) => i.user_id))];
  const { data: profs } = await supabase
    .from('profiles').select('id, nickname, avatar_url').in('id', ids);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pm: Record<string, any> = Object.fromEntries((profs ?? []).map((p: any) => [p.id, p]));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return items.map((i: any) => ({ ...i, profiles: pm[i.user_id] ?? null }));
}

/** GET /api/discussions?isbn=... → 책 광장 토론 댓글 */
export async function GET(request: NextRequest) {
  const isbn = request.nextUrl.searchParams.get('isbn');
  if (!isbn) return NextResponse.json({ discussions: [] });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  const { data, error } = await supabase
    .from('discussions')
    .select('*')
    .eq('isbn', isbn)
    .is('parent_id', null)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const withProfiles = await attachProfiles(supabase, data ?? []);
  const discussions = await Promise.all(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    withProfiles.map(async (comment: any) => {
      const { data: replyData } = await supabase
        .from('discussions')
        .select('*')
        .eq('parent_id', comment.id)
        .order('created_at', { ascending: true });
      const replies = await attachProfiles(supabase, replyData ?? []);
      return { ...comment, replies };
    })
  );

  return NextResponse.json({ discussions });
}

/** POST /api/discussions → 댓글/답글 등록 */
export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  const body = await request.json();
  const { isbn, content, parentId, isSpoiler, readStatus } = body;

  if (!isbn || !content?.trim()) {
    return NextResponse.json({ error: '필수 항목이 누락되었습니다' }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  const { data, error } = await supabase
    .from('discussions')
    .insert({
      user_id: user.id,
      isbn,
      content: content.trim(),
      parent_id: parentId ?? null,
      is_spoiler: isSpoiler ?? false,
      read_status: readStatus ?? null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: profile } = await supabase
    .from('profiles').select('id, nickname, avatar_url').eq('id', user.id).single();

  return NextResponse.json({ discussion: { ...data, profiles: profile ?? null, replies: [] } });
}
