'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, X, FileText, MessageCircle } from 'lucide-react';
import { mockBooks, GENRES } from '@/lib/mock-data';
import { Genre } from '@/types';

const SORT_OPTIONS = ['핫한 순', '최신 로그 순', '별점 높은 순'] as const;
const RECENT_SEARCHES = ['한강', '에세이', '파친코', '자기계발'];

type SortOption = typeof SORT_OPTIONS[number];

export default function SquarePage() {
  const [query, setQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<Genre>('전체');
  const [sortBy, setSortBy] = useState<SortOption>('핫한 순');
  const [showDropdown, setShowDropdown] = useState(false);

  // Debounced search filter
  const filtered = mockBooks.filter((book) => {
    const matchesQuery = !query || book.title.includes(query) || book.author.includes(query);
    const matchesGenre = selectedGenre === '전체' || book.genre === selectedGenre;
    return matchesQuery && matchesGenre;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === '별점 높은 순') return b.avgRating - a.avgRating;
    if (sortBy === '최신 로그 순') return b.postCount - a.postCount;
    return b.logCount - a.logCount;
  });

  const handleQueryChange = useCallback((v: string) => {
    setQuery(v);
    setShowDropdown(v.length === 0);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6">
      {/* Sticky search bar */}
      <div className="sticky top-[57px] z-40 bg-[#f8f9fc] pt-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => setShowDropdown(!query)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
            placeholder="책 제목, 저자 검색"
            className="w-full pl-9 pr-10 py-3 bg-white border border-gray-200 rounded-2xl text-sm focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 transition-all shadow-sm"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setShowDropdown(false); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Autocomplete dropdown */}
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden z-50">
              <p className="text-[10px] font-bold text-gray-400 px-4 pt-3 pb-1 uppercase">최근 검색어</p>
              {RECENT_SEARCHES.map((term) => (
                <button
                  key={term}
                  onMouseDown={() => { setQuery(term); setShowDropdown(false); }}
                  className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 text-left"
                >
                  <Search className="w-3.5 h-3.5 text-gray-300" />
                  <span className="text-sm text-gray-700">{term}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Genre tabs */}
      <div className="flex gap-2 py-2 flex-wrap border-b border-gray-100">
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => setSelectedGenre(genre)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selectedGenre === genre
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-500 hover:border-indigo-300'
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Sort + result count */}
      <div className="flex items-center justify-between py-3">
        <p className="text-xs text-gray-500">
          {query ? <><span className="font-bold text-gray-700">&ldquo;{query}&rdquo;</span> 검색 결과 </> : ''}
          <span className="font-semibold text-gray-700">{sorted.length}권</span>
        </p>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none bg-white"
        >
          {SORT_OPTIONS.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* Book card grid */}
      <div className="pb-10 grid grid-cols-2 gap-4">
        {sorted.map((book) => {
          // Representative short log
          const repLog = book.title === '채식주의자' ? '살처럼 파고드는 문장들. 오래 마음에 남는다.'
            : book.title === '82년생 김지영' ? '평범함이 결국 폭력이었다는 걸 알게 됐다.'
            : book.title === '아몬드' ? '감정 없는 소년에게서 감정을 배웠다.'
            : book.title === '파친코' ? '역사의 무게를 온몸으로 버텼다.'
            : book.title === '클라라와 태양' ? 'AI가 인간보다 더 인간적이었다.'
            : book.title === '소년이 온다' ? '그날의 기억은 끝나지 않았다.'
            : book.title === '트렌드 코리아 2026' ? '2026년을 읽는 가장 빠른 방법.'
            : '꼭 한번 읽어볼 만한 책이다.';

          return (
            <Link
              key={book.id}
              href={`/book/${book.isbn}`}
              className="flex gap-3 bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-shadow group"
            >
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-14 h-20 object-cover rounded-xl shadow-sm shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-0.5">
                  <p className="font-bold text-sm text-gray-900 group-hover:text-indigo-600 leading-tight transition-colors line-clamp-2">{book.title}</p>
                  <span className={`text-[10px] shrink-0 px-2 py-0.5 rounded-full font-medium mt-0.5 ${
                    book.genre === '소설' ? 'bg-violet-100 text-violet-700' :
                    book.genre === '경제경영' ? 'bg-green-100 text-green-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>{book.genre}</span>
                </div>
                <p className="text-xs text-gray-400 mb-1.5">{book.author} · {book.publisher}</p>

                {/* Rating */}
                <div className="flex items-center gap-1 mb-2">
                  {[1,2,3,4,5].map((s) => (
                    <span key={s} className={`text-xs ${book.avgRating >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                  ))}
                  <span className="text-xs text-gray-500 ml-1">{book.avgRating}</span>
                </div>

                {/* Representative log */}
                <p className="text-xs text-gray-500 italic line-clamp-1 border-l-2 border-indigo-200 pl-2 mb-2">
                  &ldquo;{repLog}&rdquo;
                </p>

                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="flex items-center gap-1"><FileText className="w-3 h-3" />로그 {book.logCount}</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />대화 {book.talkCount}</span>
                </div>
              </div>
            </Link>
          );
        })}

        {sorted.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-sm font-medium">검색 결과가 없어요</p>
            <p className="text-xs mt-1">다른 키워드로 검색해보세요</p>
          </div>
        )}
      </div>
    </div>
  );
}
