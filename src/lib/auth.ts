import { NextRequest } from 'next/server';

export interface AuthUser {
  id: string;
  nickname: string;
  avatarUrl: string;
}

/** Request 쿠키에서 카카오 로그인 유저 정보를 파싱 */
export function getUserFromRequest(request: NextRequest): AuthUser | null {
  const cookie = request.cookies.get('kakao_user');
  if (!cookie?.value) return null;

  // Next.js가 이미 디코딩한 경우 (서버사이드)
  try {
    const parsed = JSON.parse(cookie.value);
    if (parsed?.id) return parsed as AuthUser;
  } catch { /* 다음 방법 시도 */ }

  // URL 인코딩된 경우
  try {
    return JSON.parse(decodeURIComponent(cookie.value)) as AuthUser;
  } catch {
    return null;
  }
}
