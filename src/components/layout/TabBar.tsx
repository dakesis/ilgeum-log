'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Users, PenLine, ShoppingBag, X, LogOut, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/', label: '홈', icon: Home },
  { href: '/my-log', label: '나의 독서방', icon: BookOpen },
  { href: '/square', label: '북토크광장', icon: Users },
  { href: '/store', label: '상점', icon: ShoppingBag },
] as const;

interface KakaoUser {
  id: string;
  nickname: string;
  avatarUrl: string;
}

function readKakaoUser(): KakaoUser | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/kakao_user=([^;]+)/);
  if (!match) return null;
  const raw = match[1];
  try { return JSON.parse(decodeURIComponent(raw)); } catch { /* 다음 시도 */ }
  try { return JSON.parse(raw); } catch { return null; }
}

function LoginModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl p-8 w-[340px] text-center">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors">
          <X className="w-4 h-4" />
        </button>
        <div className="flex items-center justify-center gap-2 mb-6">
          <BookOpen className="w-7 h-7 text-gray-900" />
          <span className="font-bold text-xl text-gray-900 tracking-tight font-serif-kr">읽음-로그</span>
        </div>
        <p className="text-base font-bold text-gray-900 mb-1">독서 기록을 시작해보세요</p>
        <p className="text-sm text-gray-400 mb-8">포스팅 작성과 내 서재 관리를 위해<br />로그인이 필요해요</p>
        <a href="/api/auth/kakao" className="flex items-center justify-center gap-3 w-full py-3.5 bg-[#FEE500] text-[#191919] rounded-2xl text-sm font-bold hover:bg-[#F5DC00] transition-colors">
          <svg width="18" height="17" viewBox="0 0 18 17" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M9 0C4.029 0 0 2.988 0 6.675c0 2.387 1.537 4.477 3.864 5.677L2.893 16.38l4.733-3.159c.44.063.896.1 1.374.1 4.971 0 9-2.988 9-6.646C18 2.988 13.971 0 9 0z" fill="#191919"/></svg>
          카카오 로그인
        </a>
        <p className="text-[11px] text-gray-300 mt-4">로그인 시 <span className="text-gray-400">이용약관</span> 및 <span className="text-gray-400">개인정보처리방침</span>에 동의하게 됩니다</p>
      </div>
    </div>
  );
}

export default function TabBar() {
  const pathname = usePathname();
  const [kakaoUser, setKakaoUser] = useState<KakaoUser | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => { setKakaoUser(readKakaoUser()); }, []);

  const handleLogout = () => {
    document.cookie = 'kakao_user=; max-age=0; path=/';
    setKakaoUser(null);
  };

  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      {/* ── 상단 헤더 ─────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-1.5 shrink-0">
            <BookOpen className="w-5 h-5 text-gray-900" />
            <span className="font-bold text-base text-gray-900 tracking-tight font-serif-kr">읽음-로그</span>
          </Link>

          {/* Nav links — md+ */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            {TABS.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                isActive(href) ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
              )}>
                <Icon className="w-4 h-4" />{label}
              </Link>
            ))}
          </nav>

          <div className="flex-1 md:hidden" />

          {/* 우측 */}
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/write" className="hidden md:flex items-center gap-1.5 px-4 py-2 text-sm font-bold bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors">
              <PenLine className="w-4 h-4" />포스팅 남기기
            </Link>

            {kakaoUser ? (
              <div className="flex items-center gap-1.5">
                <Link href="/profile" className="flex items-center gap-2 group">
                  {kakaoUser.avatarUrl
                    ? <img src={kakaoUser.avatarUrl} alt={kakaoUser.nickname} className="w-8 h-8 rounded-full border border-gray-200 shrink-0 group-hover:ring-2 group-hover:ring-gray-300 transition-all" />
                    : <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-700 shrink-0 group-hover:ring-2 group-hover:ring-gray-300 transition-all">{kakaoUser.nickname[0]}</div>
                  }
                  <span className="text-sm text-gray-700 hidden lg:block">안녕하세요, <span className="font-bold">{kakaoUser.nickname}</span>님</span>
                </Link>
                <Link href="/profile" title="프로필 설정" className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors hidden md:flex">
                  <Settings className="w-4 h-4" />
                </Link>
                <button onClick={handleLogout} title="로그아웃" className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors hidden md:flex">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button onClick={() => setShowLogin(true)} className="flex items-center gap-1.5 px-3 py-2 bg-[#FEE500] text-[#191919] text-sm font-bold rounded-full hover:bg-[#F5DC00] transition-colors">
                <svg width="14" height="13" viewBox="0 0 14 13" fill="none"><path fillRule="evenodd" clipRule="evenodd" d="M7 0C3.134 0 0 2.37 0 5.3c0 1.894 1.222 3.553 3.07 4.504L2.3 13l3.76-2.507c.3.042.608.063.94.063 3.866 0 7-2.37 7-5.256C14 2.37 10.866 0 7 0z" fill="#191919"/></svg>
                <span className="hidden sm:inline">로그인</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── 모바일 하단 네비게이션 ────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200/80 safe-area-inset-bottom">
        <div className="flex items-center h-16 px-2">
          <Link href="/" className={cn('flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors', isActive('/') ? 'text-gray-900' : 'text-gray-400 hover:text-gray-700')}>
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-medium">홈</span>
          </Link>
          <Link href="/my-log" className={cn('flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors', isActive('/my-log') ? 'text-gray-900' : 'text-gray-400 hover:text-gray-700')}>
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-medium">독서방</span>
          </Link>
          {/* 가운데 글쓰기 — 강조 */}
          <Link href="/write" className="flex-1 flex flex-col items-center py-1 -mt-5">
            <div className="w-12 h-12 rounded-full bg-gray-900 flex items-center justify-center shadow-lg shadow-gray-400/30">
              <PenLine className="w-5 h-5 text-white" />
            </div>
          </Link>
          <Link href="/square" className={cn('flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors', isActive('/square') ? 'text-gray-900' : 'text-gray-400 hover:text-gray-700')}>
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-medium">광장</span>
          </Link>
          {kakaoUser ? (
            <Link href="/profile" className={cn('flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors', isActive('/profile') ? 'text-gray-900' : 'text-gray-400 hover:text-gray-700')}>
              {kakaoUser.avatarUrl
                ? <img src={kakaoUser.avatarUrl} alt="" className="w-5 h-5 rounded-full object-cover" />
                : <div className="w-5 h-5 rounded-full bg-gray-300 flex items-center justify-center text-[9px] font-bold text-gray-700">{kakaoUser.nickname[0]}</div>
              }
              <span className="text-[10px] font-medium">프로필</span>
            </Link>
          ) : (
            <button onClick={() => setShowLogin(true)} className="flex-1 flex flex-col items-center gap-0.5 py-2 text-gray-400 hover:text-gray-700 transition-colors">
              <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="text-[8px] font-bold text-gray-500">?</span>
              </div>
              <span className="text-[10px] font-medium">로그인</span>
            </button>
          )}
        </div>
      </nav>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  );
}
