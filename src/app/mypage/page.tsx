import { BookOpen, Award, Heart } from 'lucide-react';
import { currentUser, mockPosts } from '@/lib/mock-data';
import PostCard from '@/components/cards/PostCard';
import Badge from '@/components/ui/Badge';
import { BadgeType } from '@/types';

const TABS = ['내 포스팅', '뱃지 컬렉션', '위시리스트'] as const;

const BADGE_EMPTY_SLOTS: BadgeType[] = ['1st', 'early', 'reader'];

export default function MyPage() {
  const myPosts = mockPosts.filter((p) => p.author.id === currentUser.id);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile header */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <div className="flex items-start gap-5">
          <div className="relative">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.nickname}
              className="w-20 h-20 rounded-full bg-gray-100"
            />
            {/* 1st badge indicator */}
            {currentUser.badges.some((b) => b.type === '1st') && (
              <span className="absolute -bottom-1 -right-1 text-xl">👑</span>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900 mb-0.5">{currentUser.nickname}</h1>
            <p className="text-sm text-gray-500 mb-3">{currentUser.bio}</p>
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-1.5 text-gray-600">
                <BookOpen className="w-4 h-4 text-indigo-500" />
                <span className="font-bold">{currentUser.totalBooks}</span>
                <span className="text-gray-400">권 읽음</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600">
                <Award className="w-4 h-4 text-amber-500" />
                <span className="font-bold">{currentUser.badges.filter((b) => b.type === '1st').length}</span>
                <span className="text-gray-400">1st 뱃지</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600">
                <Heart className="w-4 h-4 text-red-400" />
                <span className="font-bold">{myPosts.reduce((acc, p) => acc + p.likes, 0)}</span>
                <span className="text-gray-400">좋아요</span>
              </div>
            </div>
          </div>
          <button className="px-4 py-2 border border-gray-200 text-sm font-medium text-gray-600 rounded-xl hover:bg-gray-50 transition-colors">
            프로필 편집
          </button>
        </div>
      </div>

      {/* Tabs (static for prototype) */}
      <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 mb-6">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-colors ${
              i === 0 ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Badge collection section */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <h2 className="font-bold text-gray-800 mb-1">뱃지 컬렉션</h2>
        <p className="text-xs text-gray-400 mb-4">획득한 1st Reader 뱃지 {currentUser.badges.filter((b) => b.type === '1st').length}개</p>
        <div className="grid grid-cols-4 gap-3">
          {currentUser.badges.map((badge) => (
            <div
              key={`${badge.type}-${badge.bookId}`}
              className={`rounded-xl border p-3 text-center ${
                badge.type === '1st'
                  ? 'bg-amber-50 border-amber-200'
                  : badge.type === 'early'
                  ? 'bg-slate-50 border-slate-200'
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <img src={badge.bookCover} alt={badge.bookTitle} className="w-full aspect-[3/4] object-cover rounded-lg shadow mb-2" />
              <Badge type={badge.type} size="sm" />
              <p className="text-[10px] text-gray-500 mt-1 truncate">{badge.bookTitle}</p>
            </div>
          ))}
          {/* Empty slots */}
          {Array.from({ length: Math.max(0, 8 - currentUser.badges.length) }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="rounded-xl border-2 border-dashed border-gray-200 p-3 text-center flex flex-col items-center justify-center aspect-[3/4]"
            >
              <span className="text-2xl mb-1 opacity-20">📖</span>
              <p className="text-[10px] text-gray-300">빈 슬롯</p>
            </div>
          ))}
        </div>
      </div>

      {/* My posts grid */}
      <div>
        <h2 className="font-bold text-gray-800 mb-4">내 포스팅 ({myPosts.length})</h2>
        {myPosts.length > 0 ? (
          <div className="grid grid-cols-3 gap-4">
            {myPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 rounded-2xl p-12 text-center">
            <p className="text-4xl mb-3">📚</p>
            <p className="text-gray-500 mb-4">아직 작성한 포스팅이 없어요</p>
            <a href="/write" className="inline-block px-6 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-full hover:bg-indigo-700 transition-colors">
              첫 포스팅 남기기
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
