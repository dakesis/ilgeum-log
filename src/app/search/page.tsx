'use client';

import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { mockPosts, mockBooks, trendingTags } from '@/lib/mock-data';
import PostCard from '@/components/cards/PostCard';
import Sidebar from '@/components/layout/Sidebar';

const GENRES = ['소설', '에세이', '자기계발', '역사', 'SF', '추리', '시', '경제/경영', '인문'];
const RATINGS = ['5.0', '4.0 이상', '3.0 이상'];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const toggleGenre = (genre: string) =>
    setSelectedGenres((prev) => (prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]));

  // Filter posts (mock filtering by query)
  const filteredPosts = mockPosts.filter((post) => {
    if (!query) return true;
    return (
      post.book.title.includes(query) ||
      post.book.author.includes(query) ||
      post.summary.includes(query) ||
      post.tags.some((t) => t.includes(query))
    );
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          {/* Search input */}
          <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="책 제목, 저자, 태그, 내용 검색"
                  className="w-full pl-9 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-300 focus:bg-white transition-all"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${
                  showFilters
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                필터
              </button>
            </div>

            {/* Filters */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                <div>
                  <p className="text-xs font-bold text-gray-600 mb-2">장르</p>
                  <div className="flex flex-wrap gap-2">
                    {GENRES.map((genre) => (
                      <button
                        key={genre}
                        onClick={() => toggleGenre(genre)}
                        className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                          selectedGenres.includes(genre)
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-gray-200 text-gray-600 hover:border-indigo-300'
                        }`}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-600 mb-2">최소 별점</p>
                  <div className="flex gap-2">
                    {RATINGS.map((r) => (
                      <button key={r} className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-600 hover:border-amber-400 hover:bg-amber-50 font-medium transition-colors">
                        ★ {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Trending tags */}
          {!query && (
            <div className="mb-5">
              <p className="text-sm font-bold text-gray-700 mb-2">인기 태그</p>
              <div className="flex flex-wrap gap-2">
                {trendingTags.map((tag, i) => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`flex items-center gap-1 text-sm px-3 py-1.5 rounded-full font-medium transition-colors ${
                      selectedTags.includes(tag)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-gray-200 text-gray-700 hover:border-indigo-300 hover:bg-indigo-50'
                    }`}
                  >
                    <span className="text-gray-400 text-xs">#{i + 1}</span>
                    {tag}
                    {selectedTags.includes(tag) && <X className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-gray-500">
              {query ? (
                <>
                  <span className="font-semibold text-gray-800">&ldquo;{query}&rdquo;</span> 검색 결과 {filteredPosts.length}개
                </>
              ) : (
                `전체 포스팅 ${filteredPosts.length}개`
              )}
            </p>
            <select className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none">
              <option>관련도순</option>
              <option>최신순</option>
              <option>인기순</option>
            </select>
          </div>

          {filteredPosts.length > 0 ? (
            <div className="grid grid-cols-3 gap-4">
              {filteredPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
              <p className="text-4xl mb-3">🔍</p>
              <p className="font-medium text-gray-700 mb-1">검색 결과가 없어요</p>
              <p className="text-sm text-gray-400">다른 키워드로 검색해보세요</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <Sidebar />
      </div>
    </div>
  );
}
