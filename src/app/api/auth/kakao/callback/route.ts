import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const origin = request.nextUrl.origin;

  if (!code) {
    return NextResponse.redirect(`${origin}/?login=error`);
  }

  const REST_API_KEY = process.env.KAKAO_REST_API_KEY ?? '';
  const REDIRECT_URI = process.env.KAKAO_REDIRECT_URI ?? '';

  // 1. 액세스 토큰 발급
  const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: REST_API_KEY,
      redirect_uri: REDIRECT_URI,
      code,
    }),
  });

  const tokenData = await tokenRes.json();

  if (!tokenData.access_token) {
    return NextResponse.redirect(`${origin}/?login=error`);
  }

  // 2. 사용자 정보 조회
  const userRes = await fetch('https://kapi.kakao.com/v2/user/me', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  const userData = await userRes.json();
  const profile = userData?.kakao_account?.profile ?? {};

  const kakaoUser = {
    id: String(userData.id ?? ''),
    nickname: profile.nickname ?? '독서인',
    avatarUrl: profile.profile_image_url ?? '',
  };

  // 3. Supabase profiles 테이블에 upsert (REST API 직접 호출로 타입 오류 우회)
  try {
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (SUPABASE_URL && SUPABASE_KEY) {
      await fetch(`${SUPABASE_URL}/rest/v1/profiles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
          'Prefer': 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: kakaoUser.id,
          nickname: kakaoUser.nickname,
          avatar_url: kakaoUser.avatarUrl || null,
          updated_at: new Date().toISOString(),
        }),
      });
    }
  } catch {
    // profiles upsert 실패해도 로그인은 계속 진행
  }

  // 4. 쿠키에 저장 후 홈으로 리다이렉트
  const response = NextResponse.redirect(`${origin}/`);
  response.cookies.set('kakao_user', JSON.stringify(kakaoUser), {
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
    sameSite: 'lax',
    secure: false, // Vercel HTTP에서도 작동하도록
  });

  // 브라우저가 쿠키를 인식하도록 Cache-Control 헤더 추가
  response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');

  return response;
}
