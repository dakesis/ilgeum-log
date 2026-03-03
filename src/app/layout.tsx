import type { Metadata } from 'next';
import './globals.css';
import TabBar from '@/components/layout/TabBar';

export const metadata: Metadata = {
  title: '읽음-로그 | 독서 기록 커뮤니티',
  description: '책을 읽은 사람들이 모이는 독서 로그 커뮤니티. 1st Reader 뱃지를 모아보세요.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="antialiased bg-[#f8f9fc] text-gray-900">
        <TabBar />
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
