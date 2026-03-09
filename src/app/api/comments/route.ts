import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserFromRequest } from '@/lib/auth';

/** GET /api/comments?postId=... → 포스팅 댓글 목록 */
export async function GET(request: NextRequest) {
  const postId = request.nextUrl.searchParams.get('postId');
  if (!postId) return NextResponse.json({ comments: [] });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data: roots, error } = await supabase
    .from('post_comments')
    .select('*')
    .eq('post_id', postId)
    .is('parent_id', null)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!roots?.length) return NextResponse.json({ comments: [] });

  // profiles 병합
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userIds = [...new Set(roots.map((c: any) => c.user_id))];
  const { data: profs } = await supabase.from('profiles').select('id, nickname, avatar_url').in('id', userIds);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pm: Record<string, any> = Object.fromEntries((profs ?? []).map((p: any) => [p.id, p]));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const comments = await Promise.all(roots.map(async (c: any) => {
    const { data: replies } = await supabase
      .from('post_comments')
      .select('*')
      .eq('parent_id', c.id)
      .order('created_at', { ascending: true });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rIds = [...new Set((replies ?? []).map((r: any) => r.user_id))];
    const { data: rProfs } = await supabase.from('profiles').select('id, nickname, avatar_url').in('id', rIds);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rpm: Record<string, any> = Object.fromEntries((rProfs ?? []).map((p: any) => [p.id, p]));

    return {
      ...c,
      profiles: pm[c.user_id] ?? null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      replies: (replies ?? []).map((r: any) => ({ ...r, profiles: rpm[r.user_id] ?? null })),
    };
  }));

  return NextResponse.json({ comments });
}

/** POST /api/comments → 댓글/답글 등록 */
export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  const { postId, content, parentId, isSpoiler } = await request.json();
  if (!postId || !content?.trim()) {
    return NextResponse.json({ error: '필수 항목 누락' }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  const { data, error } = await supabase
    .from('post_comments')
    .insert({
      post_id: postId,
      user_id: user.id,
      content: content.trim(),
      parent_id: parentId ?? null,
      is_spoiler: isSpoiler ?? false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: profile } = await supabase
    .from('profiles').select('id, nickname, avatar_url').eq('id', user.id).single();

  return NextResponse.json({ comment: { ...data, profiles: profile ?? null, replies: [] } });
}
