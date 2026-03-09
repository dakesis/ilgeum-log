import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getUserFromRequest } from '@/lib/auth';

/** GET /api/profile → 내 프로필 조회 */
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data, error } = await supabase
    .from('profiles')
    .select('id, nickname, avatar_url, bio, created_at')
    .eq('id', user.id)
    .single();

  if (error || !data) {
    // 프로필이 없으면 쿠키 기반 기본값 반환
    return NextResponse.json({
      profile: {
        id: user.id,
        nickname: user.nickname,
        avatar_url: user.avatarUrl ?? null,
        bio: '',
        created_at: null,
      },
    });
  }

  return NextResponse.json({ profile: data });
}

/** PUT /api/profile → 프로필 수정 (닉네임, 한 줄 소개) */
export async function PUT(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return NextResponse.json({ error: '로그인이 필요합니다' }, { status: 401 });

  const body = await request.json();
  const { nickname, bio } = body;

  if (!nickname?.trim()) {
    return NextResponse.json({ error: '닉네임을 입력해주세요' }, { status: 400 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = await createClient() as any;

  const { data, error } = await supabase
    .from('profiles')
    .upsert({
      id: user.id,
      nickname: nickname.trim(),
      avatar_url: user.avatarUrl ?? null,
      bio: bio?.trim() ?? '',
      updated_at: new Date().toISOString(),
    }, { onConflict: 'id' })
    .select('id, nickname, avatar_url, bio, created_at')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 쿠키에 닉네임 반영
  const updatedUser = { id: user.id, nickname: data.nickname, avatarUrl: user.avatarUrl };
  const cookieValue = encodeURIComponent(JSON.stringify(updatedUser));

  const response = NextResponse.json({ profile: data });
  response.cookies.set('kakao_user', cookieValue, {
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
  });

  return response;
}
