import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('query') ?? '';

  if (!query.trim()) {
    return NextResponse.json({ documents: [] });
  }

  const REST_API_KEY = process.env.KAKAO_REST_API_KEY;
  if (!REST_API_KEY || REST_API_KEY.includes('여기에')) {
    return NextResponse.json({ documents: [], error: 'API key not configured' }, { status: 503 });
  }

  try {
    const res = await fetch(
      `https://dapi.kakao.com/v3/search/book?query=${encodeURIComponent(query)}&size=10`,
      {
        headers: { Authorization: `KakaoAK ${REST_API_KEY}` },
        next: { revalidate: 60 },
      }
    );

    if (!res.ok) {
      return NextResponse.json({ documents: [] }, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ documents: [] }, { status: 500 });
  }
}
