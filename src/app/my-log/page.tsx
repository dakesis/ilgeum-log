'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BookOpen, Award, Star, Calendar } from 'lucide-react';
import { currentUser, mockPosts, myLogDates } from '@/lib/mock-data';
import Badge from '@/components/ui/Badge';

const LOG_FILTER_TABS = ['전체', '짧은 로그', '긴 로그', '두 번 읽음'] as const;

// ─── Calendar ─────────────────────────────────────────────────────────────────
function ReadingCalendar() {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const year = 2026;
  const month = 3; // March
  const firstDay = new Date(year, month - 1, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month, 0).getDate();

  const hasLog = (day: number) => {
    const key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return !!myLogDates[key];
  };

  const dateKey = (day: number) =>
    `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const selectedPosts = selectedDate ? (myLogDates[selectedDate] ?? []) : [];

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4">
      <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-3">
        <Calendar className="w-4 h-4 text-indigo-500" />
        2026년 3월 독서 캘린더
      </h3>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
          <div key={d} className="text-center text-[10px] font-medium text-gray-400 py-1">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const key = dateKey(day);
          const logged = hasLog(day);
          const isSelected = selectedDate === key;
          return (
            <button
              key={day}
              onClick={() => setSelectedDate(isSelected ? null : key)}
              className={`aspect-square rounded-lg text-xs font-medium flex items-center justify-center transition-all ${
                isSelected
                  ? 'bg-indigo-600 text-white'
                  : logged
                  ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                  : 'text-gray-400 hover:bg-gray-50'
              }`}
            >
              {day}
              {logged && !isSelected && (
                <span className="absolute w-1 h-1 bg-indigo-500 rounded-full bottom-0.5" style={{ position: 'relative', display: 'block', width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#6366f1', marginTop: '1px' }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected date posts */}
      {selectedDate && selectedPosts.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-2">{selectedDate} 작성한 로그</p>
          {selectedPosts.map((postId) => {
            const post = mockPosts.find((p) => p.id === postId);
            if (!post) return null;
            return (
              <Link key={postId} href={`/book/${post.book.isbn}`} className="flex items-center gap-2 py-1.5 group">
                <img src={post.book.coverUrl} alt="" className="w-7 h-10 object-cover rounded shadow-sm" />
                <div>
                  <p className="text-xs font-semibold text-gray-800 group-hover:text-indigo-600">{post.book.title}</p>
                  <p className="text-[11px] text-gray-400 line-clamp-1">{post.summary}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── My Page ─────────────────────────────────────────────────────────────────
export default function MyLogPage() {
  const [logFilter, setLogFilter] = useState<string>('전체');
  const myPosts = mockPosts.filter((p) => p.author.id === currentUser.id);

  const filteredPosts = myPosts.filter((p) => {
    if (logFilter === '짧은 로그') return p.logType === 'short';
    if (logFilter === '긴 로그') return p.logType === 'long';
    return true;
  });

  const totalLikes = myPosts.reduce((acc, p) => acc + p.likes, 0);
  const first1st = currentUser.badges.filter((b) => b.type === '1st').length;

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      {/* Profile header + stats (full width) */}
      <div className="flex items-center gap-6 mb-6 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
        <div className="relative shrink-0">
          <img src={currentUser.avatarUrl} alt={currentUser.nickname} className="w-20 h-20 rounded-full bg-gray-100" />
          {first1st > 0 && <span className="absolute -bottom-1 -right-1 text-xl">👑</span>}
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{currentUser.nickname}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{currentUser.bio}</p>
        </div>
        <div className="flex items-center gap-6">
          {[
            { icon: <BookOpen className="w-4 h-4 text-indigo-500" />, value: myPosts.filter(p => new Date(p.createdAt).getMonth() === 2).length, label: '이달 읽은 책' },
            { icon: <span className="text-sm">📝</span>, value: myPosts.length, label: '총 로그 수' },
            { icon: <span className="text-sm">🔖</span>, value: 12, label: '담아둔 책' },
            { icon: <Award className="w-4 h-4 text-amber-500" />, value: first1st, label: '1st Reader 뱃지' },
          ].map(({ icon, value, label }) => (
            <div key={label} className="text-center px-4 border-l border-gray-100 first:border-l-0">
              <div className="flex justify-center mb-1">{icon}</div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>
        <button className="text-xs px-4 py-2 border border-gray-200 rounded-full text-gray-500 hover:bg-gray-50 shrink-0">편집</button>
      </div>

      {/* 2단 레이아웃: 왼쪽(캘린더+뱃지) / 오른쪽(로그 목록) */}
      <div className="grid grid-cols-5 gap-6">
        {/* 왼쪽 패널 */}
        <div className="col-span-2 space-y-4">
          {/* Calendar */}
          <ReadingCalendar />

          {/* Badge collection */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-3">
              <Award className="w-4 h-4 text-amber-500" />
              내 뱃지 컬렉션
              <span className="ml-1 text-xs font-normal text-gray-400">{currentUser.badges.length}개</span>
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {currentUser.badges.map((badge) => (
                <div key={`${badge.type}-${badge.bookId}`}
                  className={`rounded-xl p-2 text-center border ${
                    badge.type === '1st' ? 'bg-amber-50 border-amber-200' :
                    badge.type === 'early' ? 'bg-slate-50 border-slate-200' : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <img src={badge.bookCover} alt={badge.bookTitle} className="w-full aspect-[3/4] object-cover rounded-lg shadow mb-1.5" />
                  <Badge type={badge.type} size="sm" />
                  <p className="text-[10px] text-gray-400 mt-0.5 truncate">{badge.bookTitle}</p>
                </div>
              ))}
              {Array.from({ length: Math.max(0, 8 - currentUser.badges.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="rounded-xl border-2 border-dashed border-gray-200 aspect-[3/4] flex flex-col items-center justify-center">
                  <span className="text-xl opacity-20">📖</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 오른쪽 패널: 로그 목록 */}
        <div className="col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800">내가 로그 남긴 책</h3>
            <div className="flex gap-1.5">
              {LOG_FILTER_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setLogFilter(tab)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    logFilter === tab
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-500 hover:border-indigo-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredPosts.map((post) => (
              <Link key={post.id} href={`/book/${post.book.isbn}`}
                className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-sm transition-shadow group"
              >
                <img src={post.book.coverUrl} alt={post.book.title} className="w-12 object-cover rounded-lg shadow-sm shrink-0" style={{ height: '60px' }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-sm text-gray-900 group-hover:text-indigo-600 truncate transition-colors">{post.book.title}</p>
                    {post.badge && <Badge type={post.badge} size="sm" />}
                  </div>
                  <div className="flex items-center gap-1 mb-1">
                    {[1,2,3,4,5].map((s) => (
                      <span key={s} className={`text-xs ${post.rating >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1">{post.summary}</p>
                </div>
                <span className={`text-[10px] shrink-0 px-2 py-0.5 rounded-full font-medium ${
                  post.logType === 'short' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
                }`}>
                  {post.logType === 'short' ? '짧은' : '긴'} 로그
                </span>
              </Link>
            ))}

            {filteredPosts.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <p className="text-3xl mb-2">📚</p>
                <p className="text-sm">아직 로그가 없어요</p>
                <Link href="/write" className="inline-block mt-3 px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-full">
                  첫 로그 남기기
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
