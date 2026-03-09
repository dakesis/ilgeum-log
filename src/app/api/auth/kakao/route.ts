import { NextResponse } from 'next/server';

export async function GET() {
  const REST_API_KEY = process.env.KAKAO_REST_API_KEY ?? '';
  const REDIRECT_URI = process.env.KAKAO_REDIRECT_URI ?? '';

  const url =
    `https://kauth.kakao.com/oauth/authorize` +
    `?client_id=${REST_API_KEY}` +
    `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
    `&response_type=code`;

  return NextResponse.redirect(url);
}
