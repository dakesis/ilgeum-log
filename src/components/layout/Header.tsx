'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, BookOpen, PenSquare, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KakaoUser {
  id: string;
  nickname: string;
  avatarUrl: string;
}

function readKakaoUserCookie(): KakaoUser | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/kakao_user=([^;]+)/);
  if (!match) return null;
  try {
    return JSON.parse(decodeURIComponent(match[1]));
  } catch {
    return null;
  }
}

export default function Header() {
  const pathname = usePathname();
  const [kakaoUser, setKakaoUser] = useState<KakaoUser | null>(null);

  useEffect(() => {
    setKakaoUser(readKakaoUserCookie());
  }, []);

  const handleLogout = () => {
    document.cookie = 'kakao_user=; max-age=0; path=/';
    setKakaoUser(null);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <BookOpen className="w-6 h-6 text-gray-900" />
          <span className="font-bold text-lg text-gray-900 tracking-tight">
            읽음-로그
          </span>
        </Link>

        {/* Search bar */}
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Link href="/search">
            <input
              type="text"
              placeholder="책 제목, 저자, 태그 검색"
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 border border-transparent rounded-full focus:outline-none focus:border-gray-400 focus:bg-white transition-all cursor-pointer"
              readOnly
            />
          </Link>
        </div>

        {/* Nav actions */}
        <nav className="flex items-center gap-1 ml-auto">
          <Link
            href="/write"
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-full transition-colors',
              'bg-gray-900 text-white hover:bg-gray-800'
            )}
          >
            <PenSquare className="w-4 h-4" />
            <span className="hidden sm:inline">포스팅</span>
          </Link>

          <Link
            href="#"
            className="relative p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </Link>

          {/* 카카오 로그인 / 유저 정보 */}
          {kakaoUser ? (
            <div className="flex items-center gap-2">
              <Link href="/mypage" className={cn(
                'p-1 rounded-full transition-colors',
                pathname === '/mypage' ? 'ring-2 ring-gray-900' : 'hover:ring-2 hover:ring-gray-200'
              )}>
                {kakaoUser.avatarUrl ? (
                  <img src={kakaoUser.avatarUrl} alt={kakaoUser.nickname} className="w-8 h-8 rounded-full bg-gray-100" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                    {kakaoUser.nickname[0]}
                  </div>
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="text-xs text-gray-400 hover:text-gray-700 transition-colors hidden sm:block"
              >
                로그아웃
              </button>
            </div>
          ) : (
            <a
              href="/api/auth/kakao"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FEE500] text-[#191919] text-xs font-bold rounded-full hover:bg-[#F5DC00] transition-colors"
            >
              {/* 카카오 아이콘 */}
              <svg width="14" height="13" viewBox="0 0 14 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M7 0C3.134 0 0 2.37 0 5.3c0 1.894 1.222 3.553 3.07 4.504L2.3 13l3.76-2.507c.3.042.608.063.94.063 3.866 0 7-2.37 7-5.256C14 2.37 10.866 0 7 0z" fill="#191919"/>
              </svg>
              <span className="hidden sm:inline">카카오 로그인</span>
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
