'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Lock, Globe, Award, BookOpen, Search, X } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import type { ReadStatus } from '@/types';

interface AuthUser { id: string; nickname: string; avatarUrl: string; }

interface ShelfItem {
  id: string;
  isbn: string;
  read_status: ReadStatus;
  memo: string | null;
  books: {
    isbn: string;
    title: string;
    author: string;
    publisher: string | null;
    cover_url: string | null;
    published_at: string | null;
  };
}

const STATUS_TABS: Array<{ label: string; value: ReadStatus | '전체'; emoji: string }> = [
  { label: '전체', value: '전체', emoji: '📚' },
  { label: '읽는 중', value: '읽는 중', emoji: '🔖' },
  { label: '다 읽음', value: '다 읽음', emoji: '📖' },
  { label: '여러번 읽음', value: '여러번 읽음', emoji: '♾️' },
];

const STATUS_BADGE: Record<ReadStatus, { emoji: string; color: string }> = {
  '읽는 중':    { emoji: '🔖', color: 'bg-blue-500' },
  '다 읽음':   { emoji: '📖', color: 'bg-green-500' },
  '여러번 읽음': { emoji: '♾️', color: 'bg-purple-500' },
};

function BookTile({ item, isSelected, onClick }: {
  item: ShelfItem;
  isSelected: boolean;
  onClick: () => void;
}) {
  const badge = STATUS_BADGE[item.read_status];
  const coverUrl = item.books.cover_url ?? `https://picsum.photos/seed/${item.isbn}/200/280`;

  return (
    <button onClick={onClick} className="group relative flex flex-col items-center gap-1.5">
      <div
        className={`relative rounded-xl overflow-hidden shadow-md transition-all duration-200
          group-hover:-translate-y-1 group-hover:shadow-lg
          ${isSelected ? '-translate-y-1 shadow-lg' : ''}
        `}
        style={{ outline: isSelected ? '3px solid #111827' : undefined, outlineOffset: '2px' }}
      >
        <img src={coverUrl} alt={item.books.title} className="w-full aspect-[2/3] object-cover" style={{ width: '100%' }} />
        <div className={`absolute bottom-1 right-1 w-5 h-5 rounded-full ${badge.color} flex items-center justify-center text-[10px] shadow`}>
          {badge.emoji}
        </div>
      </div>
      <p className="text-[10px] text-gray-600 text-center leading-tight line-clamp-1 w-full px-0.5">
        {item.books.title}
      </p>
    </button>
  );
}

function BookDetailPanel({ item, onClose, onUpdate }: {
  item: ShelfItem;
  onClose: () => void;
  onUpdate: (isbn: string, readStatus: ReadStatus, memo: string) => void;
}) {
  const [readStatus, setReadStatus] = useState<ReadStatus>(item.read_status);
  const [memo, setMemo] = useState(item.memo ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch('/api/shelf', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isbn: item.isbn, readStatus, memo }),
      });
      onUpdate(item.isbn, readStatus, memo);
    } finally {
      setSaving(false);
    }
  };

  const coverUrl = item.books.cover_url ?? `https://picsum.photos/seed/${item.isbn}/200/280`;

  return (
    <div className="mt-4 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex gap-5 items-start">
        <img src={coverUrl} alt={item.books.title} className="w-20 h-28 object-cover rounded-xl shadow-md shrink-0" />

        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-gray-900 leading-tight mb-0.5">{item.books.title}</h3>
          <p className="text-sm text-gray-400 mb-3">{item.books.author} · {item.books.publisher}</p>

          <div className="flex gap-1.5 mb-3 flex-wrap">
            {(['읽는 중', '다 읽음', '여러번 읽음'] as ReadStatus[]).map((s) => (
              <button
                key={s}
                onClick={() => setReadStatus(s)}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                  readStatus === s
                    ? 'bg-gray-900 border-gray-900 text-white'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900'
                }`}
              >
                {STATUS_BADGE[s].emoji} {s}
              </button>
            ))}
          </div>

          <textarea
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="나만의 메모를 남겨보세요 (비공개)"
            rows={2}
            className="w-full text-xs border border-gray-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:border-gray-400 text-gray-700 placeholder:text-gray-400 bg-gray-50"
          />
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          <Link
            href={`/book/${item.isbn}`}
            className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-800 transition-colors whitespace-nowrap"
          >
            광장으로 가기 →
          </Link>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 border border-gray-900 text-gray-900 text-xs rounded-xl hover:bg-gray-50 transition-colors font-medium"
          >
            {saving ? '저장 중...' : '저장'}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-200 text-gray-400 text-xs rounded-xl hover:bg-gray-50 transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}

type SortKey = 'recent' | 'title';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export default function MyLogPage() {
  const [statusFilter, setStatusFilter] = useState<ReadStatus | '전체'>('전체');
  const [isPublic, setIsPublic] = useState(true);
  const [selectedIsbn, setSelectedIsbn] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('recent');
  const [shelf, setShelf] = useState<ShelfItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const raw = readCookie('kakao_user');
    if (raw) {
      try { setUser(JSON.parse(raw)); } catch {}
    }
  }, []);

  const fetchShelf = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/shelf');
      if (res.ok) {
        const data = await res.json();
        setShelf(data.shelf ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchShelf(); }, [fetchShelf]);

  const handleUpdate = (isbn: string, readStatus: ReadStatus, memo: string) => {
    setShelf(prev => prev.map(item =>
      item.isbn === isbn ? { ...item, read_status: readStatus, memo } : item
    ));
  };

  const filteredBooks = useMemo(() => {
    let books = shelf.filter((item) => {
      const matchStatus = statusFilter === '전체' || item.read_status === statusFilter;
      const matchSearch = !search
        || item.books.title.includes(search)
        || item.books.author.includes(search);
      return matchStatus && matchSearch;
    });
    if (sortKey === 'title') books = [...books].sort((a, b) => a.books.title.localeCompare(b.books.title, 'ko'));
    return books;
  }, [shelf, statusFilter, search, sortKey]);

  const selectedItem = selectedIsbn ? filteredBooks.find(item => item.isbn === selectedIsbn) : null;

  const totalRead = shelf.filter(item => item.read_status === '다 읽음' || item.read_status === '여러번 읽음').length;
  const reading = shelf.filter(item => item.read_status === '읽는 중').length;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fdfaf5' }}>
      <div className="max-w-5xl mx-auto px-6 py-8">

        <h1 className="text-2xl font-bold text-gray-900 mb-5">나의 독서방</h1>

        {/* 광고 배너 */}
        <div className="mb-5 px-4 py-3 bg-white border border-dashed border-gray-200 rounded-2xl flex items-center justify-between shadow-sm">
          <div>
            <span className="text-[9px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium mr-2">광고</span>
            <span className="text-xs text-gray-400">광고 배너 영역 — 추후 광고가 표시됩니다</span>
          </div>
          <span className="text-[10px] text-gray-300">광고 문의</span>
        </div>

        {/* 프로필 헤더 */}
        <div className="bg-white border border-gray-100 rounded-2xl px-6 py-5 mb-6 shadow-sm">
          {user ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="relative shrink-0">
                  {user.avatarUrl
                    ? <img src={user.avatarUrl} alt={user.nickname} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gray-100 object-cover" />
                    : <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-700">{user.nickname[0]}</div>
                  }
                </div>
                <div className="flex-1">
                  <h2 className="text-base sm:text-lg font-bold text-gray-900 font-serif-kr">{user.nickname}</h2>
                  <p className="text-xs sm:text-sm text-gray-400 mt-0.5">내 독서 기록</p>
                </div>
              </div>
              <div className="flex items-center gap-0 sm:gap-5 sm:ml-auto">
                {[
                  { icon: <BookOpen className="w-4 h-4 text-green-500" />, value: totalRead, label: '완독' },
                  { icon: <span className="text-sm">🔖</span>, value: reading, label: '읽는 중' },
                  { icon: <Award className="w-4 h-4 text-amber-500" />, value: 0, label: '1st 뱃지' },
                ].map(({ icon, value, label }) => (
                  <div key={label} className="text-center flex-1 sm:flex-none px-3 sm:px-4 border-r sm:border-r-0 sm:border-l border-gray-100 last:border-r-0 first:border-l-0">
                    <div className="flex justify-center mb-0.5">{icon}</div>
                    <p className="text-lg sm:text-xl font-bold text-gray-900">{value}</p>
                    <p className="text-[10px] sm:text-xs text-gray-400">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                <BookOpen className="w-7 h-7 text-gray-300" />
              </div>
              <div>
                <p className="text-base font-medium text-gray-900">로그인이 필요해요</p>
                <p className="text-sm text-gray-400 mt-0.5">카카오 로그인 후 내서재를 이용할 수 있어요</p>
              </div>
            </div>
          )}
        </div>

        {/* 툴바 */}
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setSelectedIsbn(null); }}
              placeholder="내 독서 기록에서 검색..."
              className="w-full pl-8 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-gray-400 transition-all"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="shrink-0 text-xs border border-gray-200 rounded-xl px-2.5 py-2 text-gray-600 focus:outline-none bg-white"
          >
            <option value="recent">최근 추가순</option>
            <option value="title">제목순</option>
          </select>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_TABS.map(({ label, value, emoji }) => (
              <button
                key={value}
                onClick={() => { setStatusFilter(value); setSelectedIsbn(null); }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                  statusFilter === value
                    ? 'bg-gray-900 border-gray-900 text-white shadow-sm'
                    : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                <span>{emoji}</span>
                {label}
                {value !== '전체' && (
                  <span className={`ml-0.5 font-normal ${statusFilter === value ? 'text-gray-300' : 'text-gray-400'}`}>
                    {shelf.filter(item => item.read_status === value).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsPublic(!isPublic)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all shrink-0 ${
              isPublic ? 'bg-white border-gray-200 text-gray-600' : 'bg-gray-100 border-gray-300 text-gray-500'
            }`}
          >
            {isPublic
              ? <><Globe className="w-3.5 h-3.5 text-green-500" />공개</>
              : <><Lock className="w-3.5 h-3.5 text-gray-400" />비공개</>
            }
          </button>
        </div>

        {/* 책장 그리드 */}
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
          {loading ? (
            <div className="text-center py-16 text-gray-400">
              <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm">독서 기록 불러오는 중...</p>
            </div>
          ) : !user ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">🔒</p>
              <p className="text-sm">로그인 후 내서재를 이용할 수 있어요</p>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📚</p>
              <p className="text-sm">아직 책이 없어요</p>
              <p className="text-xs mt-1 text-gray-300">포스팅을 작성하면 자동으로 추가돼요</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-2.5 sm:gap-3">
              {filteredBooks.map((item) => (
                <BookTile
                  key={item.isbn}
                  item={item}
                  isSelected={selectedIsbn === item.isbn}
                  onClick={() => setSelectedIsbn(selectedIsbn === item.isbn ? null : item.isbn)}
                />
              ))}
              {Array.from({ length: Math.max(0, (7 - (filteredBooks.length % 7)) % 7) }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-[2/3] rounded-xl border-2 border-dashed border-gray-100" />
              ))}
            </div>
          )}

          <p className="text-xs text-gray-300 text-right mt-4">
            총 {filteredBooks.length}권 읽으면 계속 쌓인다 📚
          </p>
        </div>

        {selectedItem && (
          <BookDetailPanel
            item={selectedItem}
            onClose={() => setSelectedIsbn(null)}
            onUpdate={handleUpdate}
          />
        )}

      </div>
    </div>
  );
}
