'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { MessageCircle, FileText, Star, Search, X, Heart } from 'lucide-react';
import { hotTopicBooks, libraryBooks, bookSidebarData, mockPosts, GENRES } from '@/lib/mock-data';
import { Book, Genre, Post } from '@/types';

const INDICATORS = [
  { label: '💬 핫한 대화', color: 'bg-gray-800' },
  { label: '📖 많이 읽히는 중', color: 'bg-gray-700' },
  { label: '🔖 많이 담는 책', color: 'bg-gray-600' },
];

// 짧은 포스팅 (40자 이내 공개글)
const SHORT_POSTS = mockPosts.filter(p => p.content.length <= 40 && p.isPublic);

// 광고 목록 (추후 실제 광고로 교체)
const ADS = [
  { id: 'ad1', company: '예스24', copy: '오늘 읽기로 한 책, 예스24에서 바로 만나보세요', cta: '지금 보기', bg: 'bg-blue-50', border: 'border-blue-100' },
  { id: 'ad2', company: '알라딘', copy: '새 책도 중고책도. 지갑도 지구도 함께 웃어요', cta: '구경하기', bg: 'bg-green-50', border: 'border-green-100' },
];

type SortType = 'default' | 'popular' | 'latest';

// ─── Hot Topic 상단 배너 ──────────────────────────────────────────────────────
function HotTopicGrid() {
  return (
    <section className="py-5 border-b border-gray-100/80">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] mb-3">
        실시간 핫 토픽
      </p>
      {/* 모바일: 가로 스크롤 카드, sm+: 3열 그리드 */}
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
        {hotTopicBooks.map((book, i) => (
          <Link
            key={book.id}
            href={`/book/${book.isbn}`}
            className="shrink-0 w-[260px] sm:w-auto group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all"
          >
            <div className="flex gap-3 p-3.5">
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-12 rounded-xl shadow-sm shrink-0 object-cover"
                style={{ height: '68px' }}
              />
              <div className="flex-1 min-w-0 py-0.5">
                <span className={`inline-flex items-center text-[9px] font-bold text-white px-2 py-0.5 rounded-full mb-2 whitespace-nowrap ${INDICATORS[i].color}`}>
                  {INDICATORS[i].label}
                </span>
                <p className="font-bold text-sm text-gray-900 leading-snug truncate font-serif-kr">{book.title}</p>
                <p className="text-xs text-gray-400 mb-1.5 truncate">{book.author}</p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="flex items-center gap-0.5"><FileText className="w-3 h-3" />{book.logCount}</span>
                  <span className="flex items-center gap-0.5"><MessageCircle className="w-3 h-3" />{book.talkCount}</span>
                  <span className="flex items-center gap-0.5 text-amber-500"><Star className="w-3 h-3 fill-amber-400" />{book.avgRating}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ─── 짧은 포스팅 카드 (마소너리 믹스) ───────────────────────────────────────
function ShortPostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  return (
    <Link href={`/book/${post.book.isbn}`} className="break-inside-avoid block mb-3 group">
      <div className="bg-stone-50 border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-shadow">
        <p className="text-3xl text-gray-200 font-serif-kr leading-none select-none">&ldquo;</p>
        <p className="text-sm text-gray-800 leading-relaxed -mt-1 mb-3">
          {post.content}
        </p>
        <div className="flex items-center gap-2 mb-2.5">
          <img src={post.author.avatarUrl} alt={post.author.nickname} className="w-5 h-5 rounded-full shrink-0" />
          <span className="text-xs text-gray-500 truncate">{post.author.nickname}</span>
          <span className="text-gray-200 text-xs">·</span>
          <span className="text-xs text-gray-400 truncate line-clamp-1">{post.book.title}</span>
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
          <button
            onClick={(e) => { e.preventDefault(); setLiked(l => !l); }}
            className={`flex items-center gap-0.5 text-xs transition-colors ${liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
          >
            <Heart className={`w-3 h-3 ${liked ? 'fill-rose-500' : ''}`} />
            {post.likes + (liked ? 1 : 0)}
          </button>
          <span className="ml-auto text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
            짧은 포스팅
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── 광고 카드 ────────────────────────────────────────────────────────────────
function AdCard({ ad }: { ad: typeof ADS[0] }) {
  return (
    <div className="break-inside-avoid block mb-3">
      <div className={`${ad.bg} border ${ad.border} rounded-2xl p-4`}>
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[9px] text-gray-400 bg-white border border-gray-100 px-2 py-0.5 rounded-full font-medium">광고</span>
          <span className="text-xs font-bold text-gray-500">{ad.company}</span>
        </div>
        <p className="text-sm text-gray-700 leading-relaxed mb-3">{ad.copy}</p>
        <button className="w-full py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
          {ad.cta}
        </button>
      </div>
    </div>
  );
}

// ─── 책 카드 ─────────────────────────────────────────────────────────────────
function BookMasonryCard({ book, index }: { book: Book; index: number }) {
  const variant = index % 5;
  const hasQuote = variant === 1 || variant === 4;
  const hasStats = variant === 2;
  const isTall = variant === 3;

  const sidebarQuote = bookSidebarData[book.id]?.savedQuotes?.[0];
  const quote = sidebarQuote ?? '이 책과 함께한 시간은 오래 기억될 거예요.';

  const aspectStyle = isTall
    ? { aspectRatio: '2 / 3.4' }
    : hasQuote
    ? { aspectRatio: '2 / 2.6' }
    : { aspectRatio: '2 / 3' };

  return (
    <Link href={`/book/${book.isbn}`} className="break-inside-avoid block mb-3 group">
      <div className="relative overflow-hidden rounded-2xl shadow-sm group-hover:shadow-lg transition-all duration-300">
        <img
          src={book.coverUrl}
          alt={book.title}
          className="w-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
          style={aspectStyle}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent">
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <p className="text-white font-bold text-sm leading-tight line-clamp-2 drop-shadow-sm font-serif-kr">{book.title}</p>
            <p className="text-white/70 text-xs mt-0.5">{book.author}</p>
            {hasStats && (
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-amber-400 text-xs font-medium">★ {book.avgRating}</span>
                <span className="text-white/50 text-xs">로그 {book.logCount}</span>
              </div>
            )}
          </div>
        </div>
        <div className="absolute top-2.5 left-2.5">
          <span className="bg-black/40 backdrop-blur-sm text-white text-[9px] font-medium px-2 py-0.5 rounded-full">
            {book.genre}
          </span>
        </div>
      </div>
      {hasQuote && (
        <div className="bg-stone-50 border border-t-0 border-gray-100 rounded-b-2xl px-3 py-2.5">
          <p className="text-[11px] text-gray-500 italic leading-relaxed line-clamp-2 font-serif-kr">&ldquo;{quote}&rdquo;</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-amber-500 text-xs font-medium">★ {book.avgRating}</span>
            <span className="text-gray-300 text-xs">|</span>
            <span className="text-gray-400 text-xs">로그 {book.logCount}</span>
          </div>
        </div>
      )}
    </Link>
  );
}

// ─── 필터 바 ─────────────────────────────────────────────────────────────────
type FilterBarProps = {
  search: string; onSearch: (v: string) => void;
  genre: Genre; onGenre: (g: Genre) => void;
  sort: SortType; onSort: (s: SortType) => void;
};

function FilterBar({ search, onSearch, genre, onGenre, sort, onSort }: FilterBarProps) {
  return (
    <div className="pt-4 pb-2 space-y-3">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="책 제목, 저자 검색..."
          className="w-full pl-9 pr-9 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-gray-400 transition-all"
        />
        {search && (
          <button onClick={() => onSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Genre chips + sort */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1.5 flex-1 overflow-x-auto pb-0.5 scrollbar-none">
          {GENRES.map((g) => (
            <button
              key={g}
              onClick={() => onGenre(g)}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                genre === g
                  ? 'bg-gray-900 text-white'
                  : 'bg-white border border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value as SortType)}
          className="shrink-0 text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none bg-white"
        >
          <option value="default">기본</option>
          <option value="popular">인기도</option>
          <option value="latest">최신순</option>
        </select>
      </div>
    </div>
  );
}

// ─── 도서관 마소너리 그리드 ────────────────────────────────────────────────────
const BATCH = 15;

function LibraryGrid() {
  const [visible, setVisible] = useState(BATCH);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState<Genre>('전체');
  const [sort, setSort] = useState<SortType>('default');

  const filteredBooks = useMemo(() => {
    let books = libraryBooks.filter((b) => {
      const matchSearch = !search || b.title.includes(search) || b.author.includes(search);
      const matchGenre = genre === '전체' || b.genre === genre;
      return matchSearch && matchGenre;
    });
    if (sort === 'popular') books = [...books].sort((a, b) => b.logCount - a.logCount);
    if (sort === 'latest') books = [...books].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    return books;
  }, [search, genre, sort]);

  // 마소너리 아이템 구성: 책 + 짧은 포스팅 + 광고 믹스
  const masonryItems = useMemo(() => {
    const items: Array<
      | { kind: 'book'; data: Book; idx: number }
      | { kind: 'post'; data: Post }
      | { kind: 'ad'; data: typeof ADS[0] }
    > = [];
    let postIdx = 0;
    let adInserted = false;

    filteredBooks.slice(0, visible).forEach((book, i) => {
      items.push({ kind: 'book', data: book, idx: i });

      // 짧은 포스팅: 6개마다 1개 삽입
      if ((i + 1) % 6 === 0 && postIdx < SHORT_POSTS.length) {
        items.push({ kind: 'post', data: SHORT_POSTS[postIdx % SHORT_POSTS.length] });
        postIdx++;
      }

      // 광고: 중간쯤에 1개 삽입
      if (!adInserted && i === Math.floor(filteredBooks.slice(0, visible).length / 2) - 1) {
        items.push({ kind: 'ad', data: ADS[0] });
        adInserted = true;
      }
    });

    return items;
  }, [filteredBooks, visible]);

  return (
    <section className="pt-2 pb-20">
      <FilterBar
        search={search} onSearch={setSearch}
        genre={genre} onGenre={setGenre}
        sort={sort} onSort={setSort}
      />

      <div className="flex items-baseline justify-between mb-4 mt-1">
        <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em]">
          모든 생각
        </h2>
        <span className="text-xs text-gray-400">{filteredBooks.length}권</span>
      </div>

      {/* Pinterest 마소너리 */}
      <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-3">
        {masonryItems.map((item, i) =>
          item.kind === 'book' ? (
            <BookMasonryCard key={`book-${item.data.id}`} book={item.data} index={item.idx} />
          ) : item.kind === 'post' ? (
            <ShortPostCard key={`post-${item.data.id}-${i}`} post={item.data} />
          ) : (
            <AdCard key={`ad-${item.data.id}-${i}`} ad={item.data} />
          )
        )}
      </div>

      {filteredBooks.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-3xl mb-2">🔍</p>
          <p className="text-sm">검색 결과가 없어요</p>
          <p className="text-xs mt-1">다른 키워드나 장르로 찾아보세요</p>
        </div>
      )}

      {visible < filteredBooks.length && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setVisible((v) => Math.min(v + BATCH, filteredBooks.length))}
            className="px-10 py-3 bg-gray-900 text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors shadow-sm"
          >
            더 많은 책 보기 ({filteredBooks.length - visible}권 남음)
          </button>
        </div>
      )}

      {visible >= filteredBooks.length && filteredBooks.length > 0 && (
        <div className="text-center mt-10 text-gray-300 text-xs tracking-wide">
          — 모든 생각을 다 보셨어요 —
        </div>
      )}
    </section>
  );
}

// ─── 메인 홈 ──────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5">
      <HotTopicGrid />
      <LibraryGrid />
    </div>
  );
}
