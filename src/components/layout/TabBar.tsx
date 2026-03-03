'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Users, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: '홈', icon: Home },
  { href: '/my-log', label: '내 독서로그', icon: BookOpen },
  { href: '/square', label: '북토크광장', icon: Users },
] as const;

export default function TabBar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-1.5 shrink-0">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <span className="font-bold text-base text-gray-900 tracking-tight">
            읽음<span className="text-indigo-600">-로그</span>
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1 flex-1">
          {TABS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* CTA */}
        <Link
          href="/write"
          className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors shrink-0"
        >
          <PenLine className="w-4 h-4" />
          로그 남기기
        </Link>
      </div>
    </header>
  );
}
