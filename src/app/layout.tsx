import type { Metadata, Viewport } from 'next';
import './globals.css';
import TabBar from '@/components/layout/TabBar';
import KakaoInit from '@/components/KakaoInit';

export const metadata: Metadata = {
  title: '읽음-로그 | 독서 기록 커뮤니티',
  description: '책을 읽은 사람들이 모이는 독서 로그 커뮤니티. 1st Reader 뱃지를 모아보세요.',
};

// 모바일 뷰포트 설정 — 이게 없으면 모바일이 980px로 렌더링됨
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* 명시적 viewport — Next.js export와 이중 보험 */}
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap" />
      </head>
      <body className="antialiased text-gray-900" style={{ background: 'var(--background)' }}>
        <TabBar />
        {/* pb-16 md:pb-0 : 모바일 하단 네비 공간 확보 */}
        <main className="min-h-screen pb-16 md:pb-0">
          {children}
        </main>
        <KakaoInit />
      </body>
    </html>
  );
}
