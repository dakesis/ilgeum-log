'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { Search, X, Star, BookOpen } from 'lucide-react';
import { mockBooks, GENRES } from '@/lib/mock-data';
import { Genre } from '@/types';

const SORT_OPTIONS = ['최신순', '인기순'] as const;
type SortOption = typeof SORT_OPTIONS[number];

interface RealPost {
  id: string;
  user_id: string;
  book_isbn: string;
  post_type: 'posting' | 'memo';
  title: string | null;
  content: string;
  rating: number | null;
  read_status: string;
  tags: string[];
  is_spoiler: boolean;
  is_public: boolean;
  is_first_reader: boolean;
  like_count: number;
  created_at: string;
  profiles: { nickname: string; avatar_url: string | null } | null;
}

// DB 포스팅을 책 단위로 묶기
interface BookGroup {
  isbn: string;
  title: string;
  author: string;
  cover_url: string | null;
  posts: RealPost[];
  avgRating: number;
  latestAt: string;
}

function groupByBook(posts: RealPost[]): BookGroup[] {
  const map = new Map<string, BookGroup>();
  for (const post of posts) {
    if (!post.book_isbn) continue;
    if (!map.has(post.book_isbn)) {
      map.set(post.book_isbn, {
        isbn: post.book_isbn,
        title: post.book_isbn,
        author: '',
        cover_url: null,
        posts: [],
        avgRating: 0,
        latestAt: post.created_at,
      });
    }
    map.get(post.book_isbn)!.posts.push(post);
    if (post.created_at > map.get(post.book_isbn)!.latestAt) {
      map.get(post.book_isbn)!.latestAt = post.created_at;
    }
  }
  // 평균 별점 계산
  map.forEach((group) => {
    const rated = group.posts.filter(p => p.rating);
    group.avgRating = rated.length
      ? Math.round((rated.reduce((s, p) => s + (p.rating ?? 0), 0) / rated.length) * 10) / 10
      : 0;
  });
  return Array.from(map.values());
}

export default function SquarePage() {
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<Genre>('전체');
  const [sortBy, setSortBy] = useState<SortOption>('최신순');
  const [showDropdown, setShowDropdown] = useState(false);

  const [realPosts, setRealPosts] = useState<RealPost[]>([]);
  const [bookGroups, setBookGroups] = useState<BookGroup[]>([]);
  const [loading, setLoading] = useState(true);

  // 책 메타데이터 (books 테이블에서)
  const [bookMeta, setBookMeta] = useState<Record<string, { title: string; author: string; cover_url: string | null }>>({});

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/posts');
      if (res.ok) {
        const data = await res.json();
        setRealPosts(data.posts ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  // 책 메타 가져오기
  useEffect(() => {
    if (!realPosts.length) return;
    const isbns = [...new Set(realPosts.map(p => p.book_isbn).filter(Boolean))];
    fetch(`/api/books/meta?isbns=${isbns.join(',')}`)
      .then(r => r.json())
      .then(data => {
        if (data.books) {
          const meta: Record<string, { title: string; author: string; cover_url: string | null }> = {};
          for (const b of data.books) meta[b.isbn] = b;
          setBookMeta(meta);
        }
      })
      .catch(() => {});
  }, [realPosts]);

  // 그룹화 + 메타 병합
  useEffect(() => {
    const groups = groupByBook(realPosts);
    for (const g of groups) {
      const meta = bookMeta[g.isbn];
      if (meta) {
        g.title = meta.title;
        g.author = meta.author;
        g.cover_url = meta.cover_url;
      }
    }
    setBookGroups(groups);
  }, [realPosts, bookMeta]);

  // mock 데이터와 병합 (실제 데이터 없을 때 mock 표시)
  const mockFiltered = mockBooks.filter((book) => {
    const matchesQuery = !query || book.title.includes(query) || book.author.includes(query);
    const matchesGenre = selectedGenre === '전체' || book.genre === selectedGenre;
    return matchesQuery && matchesGenre;
  });

  const handleQueryChange = useCallback((v: string) => {
    setQuery(v);
    setShowDropdown(v.length === 0);
  }, []);

  // 정렬
  const sortedGroups = [...bookGroups].sort((a, b) => {
    if (sortBy === '인기순') return b.posts.length - a.posts.length;
    return new Date(b.latestAt).getTime() - new Date(a.latestAt).getTime();
  });

  // DB 포스팅이 있으면 그것을 먼저, 없으면 mock
  const hasRealData = sortedGroups.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-6">

      {/* 슬로건 */}
      <div className="text-center py-8 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">하나의 책은 하나의 광장</h1>
        <p className="text-sm text-gray-400 mt-1.5">책을 중심으로 모든 생각이 모이는 공간</p>
      </div>

      {/* 검색바 */}
      <div className="sticky top-[57px] z-40 bg-white pt-3 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => setShowDropdown(!query)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
            placeholder="책 제목, 저자 검색"
            className="w-full pl-9 pr-10 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:border-gray-400 transition-all shadow-sm"
          />
          {query && (
            <button onClick={() => { setQuery(''); setShowDropdown(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 장르 탭 */}
      <div className="flex gap-2 py-2 flex-wrap border-b border-gray-100">
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedGenre === genre
                ? 'bg-gray-900 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* 정렬 */}
      <div className="flex items-center justify-between py-3">
        <p className="text-xs text-gray-500">
          {hasRealData
            ? <><span className="font-semibold text-gray-700">{sortedGroups.length}권</span>의 책에 포스팅이 있어요</>
            : <span className="font-semibold text-gray-700">{mockFiltered.length}권</span>
          }
        </p>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none bg-white"
        >
          {SORT_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* 책 목록 */}
      {loading ? (
        <div className="flex flex-col items-center py-20 text-gray-400">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mb-3" />
          <p className="text-sm">불러오는 중...</p>
        </div>
      ) : hasRealData ? (
        /* 실제 DB 포스팅 기반 책 목록 */
        <div className="pb-10 grid grid-cols-2 gap-4">
          {sortedGroups.map((group) => (
            <Link
              key={group.isbn}
              href={`/book/${group.isbn}`}
              className="flex gap-3 bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-shadow group"
            >
              {group.cover_url ? (
                <img src={group.cover_url} alt={group.title} className="w-14 h-20 object-cover rounded-xl shadow-sm shrink-0" />
              ) : (
                <div className="w-14 h-20 bg-gray-100 rounded-xl flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-gray-300" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm text-gray-900 leading-tight mb-1 line-clamp-2">{group.title}</p>
                <p className="text-xs text-gray-400 mb-2">{group.author}</p>

                {group.avgRating > 0 && (
                  <div className="flex items-center gap-1 mb-2">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className={`w-3 h-3 ${group.avgRating >= s ? 'fill-amber-400 text-amber-400' : 'fill-gray-100 text-gray-200'}`} />
                    ))}
                    <span className="text-xs text-gray-500 ml-0.5">{group.avgRating}</span>
                  </div>
                )}

                {/* 최신 포스팅 미리보기 */}
                {group.posts[0] && (
                  <p className="text-xs text-gray-500 italic line-clamp-1 border-l-2 border-gray-200 pl-2 mb-2">
                    &ldquo;{group.posts[0].content}&rdquo;
                  </p>
                )}

                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>📝 {group.posts.length}개 포스팅</span>
                  {group.posts[0]?.profiles?.nickname && (
                    <span className="truncate max-w-[80px]">{group.posts[0].profiles.nickname}</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        /* 아직 포스팅 없음 → mock 데이터 표시 */
        <div className="pb-10">
          <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700">
            📌 아직 작성된 포스팅이 없어요. 포스팅을 올리면 여기에 나타납니다!
          </div>
          <div className="grid grid-cols-2 gap-4">
            {mockFiltered.map((book) => (
              <Link
                key={book.id}
                href={`/book/${book.isbn}`}
                className="flex gap-3 bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-shadow group"
              >
                <img src={book.coverUrl} alt={book.title} className="w-14 h-20 object-cover rounded-xl shadow-sm shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-0.5">
                    <p className="font-bold text-sm text-gray-900 group-hover:text-gray-600 leading-tight line-clamp-2">{book.title}</p>
                    <span className="text-[10px] shrink-0 px-2 py-0.5 rounded-full font-medium mt-0.5 bg-gray-100 text-gray-700">{book.genre}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{book.author}</p>
                  <div className="flex items-center gap-1 mb-2">
                    {[1,2,3,4,5].map((s) => (
                      <span key={s} className={`text-xs ${book.avgRating >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                    ))}
                    <span className="text-xs text-gray-500 ml-1">{book.avgRating}</span>
                  </div>
                  <div className="text-xs text-gray-400">📝 로그 {book.logCount}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
