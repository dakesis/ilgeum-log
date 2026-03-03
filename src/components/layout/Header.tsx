'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, BookOpen, PenSquare, Search, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { currentUser } from '@/lib/mock-data';

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <BookOpen className="w-6 h-6 text-indigo-600" />
          <span className="font-bold text-lg text-gray-900 tracking-tight">
            읽음<span className="text-indigo-600">-로그</span>
          </span>
        </Link>

        {/* Search bar */}
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Link href="/search">
            <input
              type="text"
              placeholder="책 제목, 저자, 태그 검색"
              className="w-full pl-9 pr-4 py-2 text-sm bg-gray-100 border border-transparent rounded-full focus:outline-none focus:border-indigo-300 focus:bg-white transition-all cursor-pointer"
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
              'bg-indigo-600 text-white hover:bg-indigo-700'
            )}
          >
            <PenSquare className="w-4 h-4" />
            <span className="hidden sm:inline">포스팅</span>
          </Link>

          <Link
            href="#"
            className="relative p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </Link>

          <Link
            href="/mypage"
            className={cn(
              'p-1 rounded-full transition-colors',
              pathname === '/mypage' ? 'ring-2 ring-indigo-500' : 'hover:ring-2 hover:ring-gray-200'
            )}
          >
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.nickname}
              className="w-8 h-8 rounded-full bg-gray-100"
            />
          </Link>
        </nav>
      </div>
    </header>
  );
}
