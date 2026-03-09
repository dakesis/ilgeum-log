import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserFromRequest } from '@/lib/auth';

const TABLE_MAP: Record<string, string> = {
  post: 'posts',
  discussion: 'discussions',
  post_comment: 'post_comments',
};

/** POST /api/likes → 좋아요 토글 */
export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  const { targetType, targetId } = await request.json();
  if (!targetType || !targetId || !TABLE_MAP[targetType]) {
    return NextResponse.json({ error: '잘못된 요청' }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  const table = TABLE_MAP[targetType];

  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('user_id', user.id)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .single();

  const { data: target } = await supabase
    .from(table).select('like_count').eq('id', targetId).single();
  const currentCount = target?.like_count ?? 0;

  if (existing) {
    await supabase.from('likes').delete().eq('id', existing.id);
    const newCount = Math.max(0, currentCount - 1);
    await supabase.from(table).update({ like_count: newCount }).eq('id', targetId);
    return NextResponse.json({ liked: false, likeCount: newCount });
  } else {
    await supabase.from('likes').insert({ user_id: user.id, target_type: targetType, target_id: targetId });
    const newCount = currentCount + 1;
    await supabase.from(table).update({ like_count: newCount }).eq('id', targetId);
    return NextResponse.json({ liked: true, likeCount: newCount });
  }
}

/** GET /api/likes?targetType=...&targetId=... → 내가 좋아요 했는지 확인 */
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ liked: false });

  const targetType = request.nextUrl.searchParams.get('targetType');
  const targetId = request.nextUrl.searchParams.get('targetId');
  if (!targetType || !targetId) return NextResponse.json({ liked: false });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;
  const { data } = await supabase
    .from('likes')
    .select('id')
    .eq('user_id', user.id)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .single();

  return NextResponse.json({ liked: !!data });
}
