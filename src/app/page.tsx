'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { FileText, Star, Search, X, Heart } from 'lucide-react';

// ─── 타입 ──────────────────────────────────────────────────────────────────────
interface HomeBook {
  isbn: string;
  title: string;
  author: string;
  cover_url: string | null;
  postCount: number;
  avgRating: number | null;
}

interface HomePost {
  id: string;
  content: string;
  book_isbn: string;
  like_count: number;
  profiles: { nickname: string; avatar_url: string | null } | null;
  bookTitle: string;
}

type SortType = 'default' | 'popular' | 'latest';

// ─── 상수 ──────────────────────────────────────────────────────────────────────
const INDICATORS = [
  { label: '💬 핫한 대화', color: 'bg-gray-800' },
  { label: '📖 많이 읽히는 중', color: 'bg-gray-700' },
  { label: '🔖 많이 담는 책', color: 'bg-gray-600' },
];

const ADS = [
  { id: 'ad1', company: '예스24', copy: '오늘 읽기로 한 책, 예스24에서 바로 만나보세요', cta: '지금 보기', bg: 'bg-blue-50', border: 'border-blue-100' },
  { id: 'ad2', company: '알라딘', copy: '새 책도 중고책도. 지갑도 지구도 함께 웃어요', cta: '구경하기', bg: 'bg-green-50', border: 'border-green-100' },
];

// ─── Hot Topic ────────────────────────────────────────────────────────────────
function HotTopicGrid({ books }: { books: HomeBook[] }) {
  if (!books.length) return null;
  const top3 = books.slice(0, 3);

  return (
    <section className="py-5 border-b border-gray-100/80">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em] mb-3">
        실시간 핫 토픽
      </p>
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
        {top3.map((book, i) => (
          <Link
            key={book.isbn}
            href={`/book/${book.isbn}`}
            className="shrink-0 w-[260px] sm:w-auto group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all"
          >
            <div className="flex gap-3 p-3.5">
              <img
                src={book.cover_url || ''}
                alt={book.title}
                className="w-12 rounded-xl shadow-sm shrink-0 object-cover"
                style={{ height: '68px' }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <div className="flex-1 min-w-0 py-0.5">
                <span className={`inline-flex items-center text-[9px] font-bold text-white px-2 py-0.5 rounded-full mb-2 whitespace-nowrap ${INDICATORS[i].color}`}>
                  {INDICATORS[i].label}
                </span>
                <p className="font-bold text-sm text-gray-900 leading-snug truncate font-serif-kr">{book.title}</p>
                <p className="text-xs text-gray-400 mb-1.5 truncate">{book.author}</p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="flex items-center gap-0.5"><FileText className="w-3 h-3" />{book.postCount}</span>
                  {book.avgRating != null && (
                    <span className="flex items-center gap-0.5 text-amber-500">
                      <Star className="w-3 h-3 fill-amber-400" />{book.avgRating.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ─── 짧은 포스팅 카드 ──────────────────────────────────────────────────────────
function ShortPostCard({ post }: { post: HomePost }) {
  const [liked, setLiked] = useState(false);
  return (
    <Link href={`/post/${post.id}`} className="break-inside-avoid block mb-3 group">
      <div className="bg-stone-50 border border-gray-100 rounded-2xl p-4 hover:shadow-md transition-shadow">
        <p className="text-3xl text-gray-200 font-serif-kr leading-none select-none">&ldquo;</p>
        <p className="text-sm text-gray-800 leading-relaxed -mt-1 mb-3">{post.content}</p>
        <div className="flex items-center gap-2 mb-2.5">
          {post.profiles?.avatar_url
            ? <img src={post.profiles.avatar_url} alt="" className="w-5 h-5 rounded-full shrink-0" />
            : <div className="w-5 h-5 rounded-full bg-gray-200 shrink-0 flex items-center justify-center text-[8px] font-bold text-gray-500">
                {post.profiles?.nickname?.[0] ?? '?'}
              </div>
          }
          <span className="text-xs text-gray-500 truncate">{post.profiles?.nickname ?? '독서인'}</span>
          <span className="text-gray-200 text-xs">·</span>
          <span className="text-xs text-gray-400 truncate">{post.bookTitle}</span>
        </div>
        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
          <button
            onClick={(e) => { e.preventDefault(); setLiked(l => !l); }}
            className={`flex items-center gap-0.5 text-xs transition-colors ${liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
          >
            <Heart className={`w-3 h-3 ${liked ? 'fill-rose-500' : ''}`} />
            {post.like_count + (liked ? 1 : 0)}
          </button>
          <span className="ml-auto text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">메모</span>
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

// ─── 책 마소너리 카드 ─────────────────────────────────────────────────────────
function BookMasonryCard({ book, index }: { book: HomeBook; index: number }) {
  const variant = index % 4;
  const hasStats = variant === 2;
  const isTall = variant === 3;
  const aspectStyle = isTall ? { aspectRatio: '2 / 3.4' } : { aspectRatio: '2 / 3' };

  return (
    <Link href={`/book/${book.isbn}`} className="break-inside-avoid block mb-3 group">
      <div className="relative overflow-hidden rounded-2xl shadow-sm group-hover:shadow-lg transition-all duration-300">
        <img
          src={book.cover_url || ''}
          alt={book.title}
          className="w-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out bg-gray-100"
          style={aspectStyle}
          onError={(e) => {
            const el = e.target as HTMLImageElement;
            el.style.background = '#f3f4f6';
            el.style.minHeight = '120px';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent">
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <p className="text-white font-bold text-sm leading-tight line-clamp-2 drop-shadow-sm font-serif-kr">{book.title}</p>
            <p className="text-white/70 text-xs mt-0.5">{book.author}</p>
            {hasStats && book.avgRating != null && (
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-amber-400 text-xs font-medium">★ {book.avgRating.toFixed(1)}</span>
                <span className="text-white/50 text-xs">로그 {book.postCount}</span>
              </div>
            )}
          </div>
        </div>
        {book.postCount > 0 && (
          <div className="absolute top-2.5 left-2.5">
            <span className="bg-black/40 backdrop-blur-sm text-white text-[9px] font-medium px-2 py-0.5 rounded-full">
              로그 {book.postCount}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}

// ─── 필터 바 ──────────────────────────────────────────────────────────────────
function FilterBar({
  search, onSearch, sort, onSort,
}: {
  search: string; onSearch: (v: string) => void;
  sort: SortType; onSort: (s: SortType) => void;
}) {
  return (
    <div className="pt-4 pb-2 space-y-3">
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
      <div className="flex justify-end">
        <select
          value={sort}
          onChange={(e) => onSort(e.target.value as SortType)}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none bg-white"
        >
          <option value="default">기본 (인기순)</option>
          <option value="popular">로그 많은 순</option>
          <option value="latest">최신 등록순</option>
        </select>
      </div>
    </div>
  );
}

// ─── 도서관 마소너리 그리드 ───────────────────────────────────────────────────
const BATCH = 15;

function LibraryGrid({ books, shortPosts }: { books: HomeBook[]; shortPosts: HomePost[] }) {
  const [visible, setVisible] = useState(BATCH);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortType>('default');

  const filteredBooks = useMemo(() => {
    let list = books.filter((b) =>
      !search || b.title.includes(search) || b.author.includes(search)
    );
    if (sort === 'popular') list = [...list].sort((a, b) => b.postCount - a.postCount);
    if (sort === 'latest') list = [...list]; // already newest first from API
    return list;
  }, [books, search, sort]);

  const masonryItems = useMemo(() => {
    type Item =
      | { kind: 'book'; data: HomeBook; idx: number }
      | { kind: 'post'; data: HomePost }
      | { kind: 'ad'; data: typeof ADS[0] };

    const items: Item[] = [];
    let postIdx = 0;
    let adInserted = false;

    filteredBooks.slice(0, visible).forEach((book, i) => {
      items.push({ kind: 'book', data: book, idx: i });
      if ((i + 1) % 6 === 0 && postIdx < shortPosts.length) {
        items.push({ kind: 'post', data: shortPosts[postIdx % shortPosts.length] });
        postIdx++;
      }
      if (!adInserted && i === Math.floor(filteredBooks.slice(0, visible).length / 2) - 1) {
        items.push({ kind: 'ad', data: ADS[0] });
        adInserted = true;
      }
    });
    return items;
  }, [filteredBooks, visible, shortPosts]);

  return (
    <section className="pt-2 pb-20">
      <FilterBar search={search} onSearch={setSearch} sort={sort} onSort={setSort} />

      <div className="flex items-baseline justify-between mb-4 mt-1">
        <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.15em]">모든 생각</h2>
        <span className="text-xs text-gray-400">{filteredBooks.length}권</span>
      </div>

      {filteredBooks.length === 0 && !search && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-3xl mb-2">📚</p>
          <p className="text-sm font-medium">아직 기록된 책이 없어요</p>
          <p className="text-xs mt-1">첫 번째 포스팅을 남겨보세요!</p>
          <Link href="/write" className="inline-block mt-4 px-5 py-2 bg-gray-900 text-white text-sm rounded-full">
            포스팅 쓰기
          </Link>
        </div>
      )}

      {filteredBooks.length === 0 && search && (
        <div className="text-center py-20 text-gray-400">
          <p className="text-3xl mb-2">🔍</p>
          <p className="text-sm">검색 결과가 없어요</p>
          <p className="text-xs mt-1">다른 키워드로 찾아보세요</p>
        </div>
      )}

      <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-3">
        {masonryItems.map((item, i) =>
          item.kind === 'book' ? (
            <BookMasonryCard key={`book-${item.data.isbn}`} book={item.data} index={item.idx} />
          ) : item.kind === 'post' ? (
            <ShortPostCard key={`post-${item.data.id}-${i}`} post={item.data} />
          ) : (
            <AdCard key={`ad-${item.data.id}-${i}`} ad={item.data} />
          )
        )}
      </div>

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

// ─── 로딩 스켈레톤 ────────────────────────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5 py-5 animate-pulse">
      <div className="h-3 w-20 bg-gray-100 rounded mb-3" />
      <div className="flex gap-3 mb-8">
        {[0, 1, 2].map(i => (
          <div key={i} className="shrink-0 w-[260px] sm:w-auto sm:flex-1 h-24 bg-gray-100 rounded-2xl" />
        ))}
      </div>
      <div className="columns-2 sm:columns-3 gap-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="break-inside-avoid mb-3 bg-gray-100 rounded-2xl" style={{ height: `${140 + (i % 3) * 40}px` }} />
        ))}
      </div>
    </div>
  );
}

// ─── 메인 홈 ──────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [books, setBooks] = useState<HomeBook[]>([]);
  const [shortPosts, setShortPosts] = useState<HomePost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // 1. 최신 공개 포스팅 가져오기
        const postsRes = await fetch('/api/posts');
        const { posts } = await postsRes.json();
        if (!posts?.length) { setLoading(false); return; }

        // 2. 책 메타데이터 가져오기
        const isbns = [...new Set(posts.map((p: any) => p.book_isbn).filter(Boolean))] as string[];
        const booksRes = await fetch(`/api/books/meta?isbns=${isbns.join(',')}`);
        const { books: booksData } = await booksRes.json();

        // 3. 책별 통계 계산
        const statsMap: Record<string, { postCount: number; ratings: number[] }> = {};
        for (const post of posts) {
          if (!post.book_isbn) continue;
          if (!statsMap[post.book_isbn]) statsMap[post.book_isbn] = { postCount: 0, ratings: [] };
          statsMap[post.book_isbn].postCount++;
          if (post.rating != null) statsMap[post.book_isbn].ratings.push(Number(post.rating));
        }

        // 4. 책 + 통계 병합 (포스팅 많은 순)
        const homeBooks: HomeBook[] = (booksData ?? []).map((b: any) => {
          const s = statsMap[b.isbn] ?? { postCount: 0, ratings: [] };
          const avg = s.ratings.length ? s.ratings.reduce((a: number, c: number) => a + c, 0) / s.ratings.length : null;
          return { isbn: b.isbn, title: b.title, author: b.author, cover_url: b.cover_url, postCount: s.postCount, avgRating: avg };
        }).sort((a: HomeBook, b: HomeBook) => b.postCount - a.postCount);

        setBooks(homeBooks);

        // 5. 짧은 포스팅 (메모, ≤40자)
        const bookMap: Record<string, any> = {};
        for (const b of (booksData ?? [])) bookMap[b.isbn] = b;

        const homePosts: HomePost[] = posts
          .filter((p: any) => p.content?.length <= 40)
          .map((p: any) => ({
            id: p.id,
            content: p.content,
            book_isbn: p.book_isbn,
            like_count: p.like_count ?? 0,
            profiles: p.profiles ?? null,
            bookTitle: bookMap[p.book_isbn]?.title ?? '',
          }));

        setShortPosts(homePosts);
      } catch (e) {
        console.error('홈 데이터 로드 실패:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-5">
      <HotTopicGrid books={books} />
      <LibraryGrid books={books} shortPosts={shortPosts} />
    </div>
  );
}
