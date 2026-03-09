'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Star, X, Plus, ChevronLeft, Check, AlertCircle, BookOpen, Globe, Lock } from 'lucide-react';
import { mockBooks } from '@/lib/mock-data';
import type { Book, ReadStatus, PostType, Genre } from '@/types';

// 카카오 책 검색 결과 → Book 타입 변환
interface KakaoBookDoc {
  title: string;
  authors: string[];
  publisher: string;
  isbn: string;
  thumbnail: string;
  datetime: string;
}

function mapKakaoBook(doc: KakaoBookDoc): Book {
  const isbn = doc.isbn.split(' ').find((s) => s.length === 13) ?? doc.isbn.replace(/\s/g, '').slice(-13);
  return {
    id: isbn || String(Math.random()),
    isbn: isbn || '',
    title: doc.title,
    author: doc.authors.join(', '),
    publisher: doc.publisher,
    coverUrl: doc.thumbnail || `https://picsum.photos/seed/${isbn}/200/280`,
    genre: '소설' as Genre,
    avgRating: 0,
    logCount: 0,
    postCount: 0,
    talkCount: 0,
    publishedAt: doc.datetime?.slice(0, 10) || '',
    readerCount: 0,
  };
}

const READ_STATUS_OPTIONS: { value: ReadStatus; label: string; emoji: string }[] = [
  { value: '읽는 중', label: '읽는 중', emoji: '🔖' },
  { value: '다 읽음', label: '다 읽음', emoji: '📖' },
  { value: '여러번 읽음', label: '여러번 읽음', emoji: '♾️' },
];

const POST_TYPE_OPTIONS: { value: PostType; label: string; emoji: string; desc: string }[] = [
  { value: 'posting', label: '포스팅', emoji: '📝', desc: '긴 감상글 · 광장에 공유' },
  { value: 'memo', label: '메모', emoji: '🔖', desc: '짧은 개인 기록' },
];

const RATING_LABELS = ['', '별로예요', '그저 그래요', '괜찮아요', '좋아요', '최고예요'];
const SUGGESTED_TAGS = ['한국문학', '추천', '완독', '재독', '올해의책', '감동'];

function WritePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // ─── Book Search ───────────────────────────────────────────────
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Book[]>(mockBooks.slice(0, 6));
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selected, setSelected] = useState<Book | null>(null);

  // ─── Form Fields ────────────────────────────────────────────────
  const [postType, setPostType] = useState<PostType>('posting');
  const [readStatus, setReadStatus] = useState<ReadStatus>('다 읽음');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const maxChars = postType === 'memo' ? 300 : 1000;
  const isLong = content.length > 150;
  // 40자 이하 = 짧은 포스팅, 초과 = 긴 포스팅 (자동 분류)
  const autoPostLength: '짧은 포스팅' | '긴 포스팅' | null =
    content.length === 0 ? null : content.length <= 40 ? '짧은 포스팅' : '긴 포스팅';

  // URL 쿼리로 책 pre-select
  useEffect(() => {
    const isbn = searchParams.get('isbn');
    if (isbn) {
      const book = mockBooks.find(b => b.isbn === isbn);
      if (book) selectBook(book);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (query.trim().length < 1) {
      setResults(mockBooks.slice(0, 6));
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    fetch(`/api/books/search?query=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (data.documents?.length > 0) {
          setResults(data.documents.map(mapKakaoBook));
        } else {
          // API 미설정이거나 결과 없으면 mock 검색 fallback
          const q = query.toLowerCase();
          setResults(
            mockBooks.filter(
              (b) =>
                b.title.toLowerCase().includes(q) ||
                b.author.toLowerCase().includes(q) ||
                b.publisher.toLowerCase().includes(q)
            )
          );
        }
      })
      .catch(() => {
        const q = query.toLowerCase();
        setResults(
          mockBooks.filter(
            (b) =>
              b.title.toLowerCase().includes(q) ||
              b.author.toLowerCase().includes(q)
          )
        );
      })
      .finally(() => setSearching(false));

    return () => controller.abort();
  }, [query]);

  // postType 변경 시 초기화
  useEffect(() => {
    setContent('');
    if (postType === 'memo') setRating(0);
  }, [postType]);

  const selectBook = (book: Book) => {
    setSelected(book);
    setQuery('');
    setShowResults(false);
    if (!tags.includes(book.author)) setTags([book.author]);
    setTimeout(() => textareaRef.current?.focus(), 150);
  };

  const clearBook = () => {
    setSelected(null);
    setTags([]);
    setRating(0);
    setContent('');
    setIsSpoiler(false);
    setTimeout(() => searchInputRef.current?.focus(), 100);
  };

  const addTag = (value?: string) => {
    const t = (value ?? tagInput).trim().replace(/^#/, '');
    if (t && tags.length < 5 && !tags.includes(t)) {
      setTags(prev => [...prev, t]);
      setTagInput('');
    }
  };

  const canSubmit = postType === 'memo'
    ? selected !== null && content.trim().length > 0
    : selected !== null && rating > 0 && content.trim().length > 0;

  const handleSubmit = async () => {
    if (!canSubmit || !selected || submitting) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          book: {
            isbn: selected.isbn,
            title: selected.title,
            author: selected.author,
            publisher: selected.publisher,
            publishedAt: selected.publishedAt,
            coverUrl: selected.coverUrl,
          },
          postType,
          content,
          rating: postType === 'posting' ? rating : null,
          readStatus,
          tags,
          isSpoiler,
          isPublic,
        }),
      });
      if (res.status === 401) {
        setSubmitError('로그인 후 이용해주세요.');
        setSubmitting(false);
        return;
      }
      if (!res.ok) {
        const data = await res.json();
        setSubmitError(data.error ?? '저장에 실패했어요. 다시 시도해주세요.');
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
      setTimeout(() => router.push('/'), 2200);
    } catch {
      setSubmitError('네트워크 오류가 발생했어요. 다시 시도해주세요.');
      setSubmitting(false);
    }
  };

  // ─── 제출 완료 화면 ─────────────────────────────────────────────
  if (submitted && selected) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 flex flex-col items-center text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-gray-900" strokeWidth={3} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {postType === 'memo' ? '메모가 저장됐어요! 🔖' : '포스팅이 올라갔어요! ✨'}
        </h2>
        <p className="text-gray-400 mb-10 text-sm">잠시 후 홈으로 이동합니다...</p>
        <div className="flex items-center gap-4 bg-white border border-gray-200 rounded-2xl px-6 py-5 shadow-sm">
          <img src={selected.coverUrl} alt={selected.title} className="w-14 h-20 object-cover rounded-lg shadow flex-shrink-0" />
          <div className="text-left">
            <p className="font-bold text-gray-900 text-base">{selected.title}</p>
            <p className="text-sm text-gray-400 mt-0.5">{selected.author}</p>
            {postType === 'posting' && (
              <div className="flex items-center gap-0.5 mt-2">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} className={`w-4 h-4 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-100 text-gray-200'}`} />
                ))}
                <span className="text-xs text-amber-600 ml-1.5 font-medium">{RATING_LABELS[rating]}</span>
              </div>
            )}
            <span className={`inline-block mt-2 text-xs px-2.5 py-0.5 rounded-full font-medium ${isPublic ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
              {isPublic ? '🌐 공개' : '🔒 비공개'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ─── 메인 폼 ────────────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* 헤더 */}
      <div className="flex items-center gap-3 mb-8">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">포스팅 남기기</h1>
          <p className="text-sm text-gray-400 mt-0.5">책에 대한 이야기를 기록해보세요</p>
        </div>
      </div>

      <div className="space-y-5">
        {/* ── STEP 1: 책 선택 ──────────────────────────────────── */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">1</span>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">책 선택</h2>
          </div>

          {selected ? (
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
              <img src={selected.coverUrl} alt={selected.title} className="w-14 h-20 object-cover rounded-lg shadow-sm flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 text-lg leading-tight">{selected.title}</p>
                <p className="text-sm text-gray-500 mt-1">{selected.author} &middot; {selected.publisher}</p>
                <span className="inline-block mt-2 text-xs bg-white text-gray-900 px-2.5 py-0.5 rounded-full border border-gray-200 font-medium">{selected.genre}</span>
              </div>
              <button onClick={clearBook} className="p-2 rounded-xl hover:bg-white text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="책 제목, 저자명으로 검색 (카카오 도서 DB)"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onFocus={() => setShowResults(true)}
                  onBlur={() => setTimeout(() => setShowResults(false), 200)}
                  className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-gray-500 focus:ring-2 focus:ring-gray-200 outline-none text-sm transition-all"
                />
                {searching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  </div>
                )}
              </div>
              {showResults && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-20 overflow-hidden">
                  {results.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <BookOpen className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">검색 결과가 없어요</p>
                    </div>
                  ) : (
                    <>
                      <div className="px-4 py-2 text-xs font-semibold text-gray-400 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
                        <span>{query ? `"${query}" 검색 결과 ${results.length}건` : '인기 도서'}</span>
                        {query && (
                          <span className="ml-auto text-[10px] bg-[#FEE500] text-[#191919] px-2 py-0.5 rounded-full font-bold">카카오 도서</span>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                        {results.map(book => (
                          <button
                            key={book.id}
                            onMouseDown={() => selectBook(book)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 text-left transition-colors"
                          >
                            <img src={book.coverUrl} alt={book.title} className="w-9 h-12 object-cover rounded-md flex-shrink-0 shadow-sm" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">{book.title}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{book.author} &middot; {book.publisher}</p>
                            </div>
                            <span className="text-[11px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full flex-shrink-0">{book.genre}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ── 책 선택 후 폼 영역 ────────────────────────────────── */}
        {selected && (
          <>
            {/* ── STEP 2: 콘텐츠 유형 ────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">2</span>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">글 유형</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {POST_TYPE_OPTIONS.map(({ value, label, emoji, desc }) => (
                  <button
                    key={value}
                    onClick={() => setPostType(value)}
                    className={`py-4 px-4 rounded-xl border-2 text-left transition-all ${
                      postType === value
                        ? 'bg-gray-100 border-gray-900 shadow-sm'
                        : 'bg-white border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <div className="text-2xl mb-1.5">{emoji}</div>
                    <p className={`text-sm font-bold ${postType === value ? 'text-gray-800' : 'text-gray-800'}`}>{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* ── STEP 3: 독서 상태 ──────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">3</span>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">독서 상태</h2>
              </div>
              <div className="flex gap-3">
                {READ_STATUS_OPTIONS.map(({ value, label, emoji }) => (
                  <button
                    key={value}
                    onClick={() => setReadStatus(value)}
                    className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                      readStatus === value
                        ? 'bg-gray-900 border-gray-900 text-white shadow-sm'
                        : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900'
                    }`}
                  >
                    <span className="mr-1.5">{emoji}</span>
                    {label}
                  </button>
                ))}
              </div>
            </section>

            {/* ── STEP 4: 별점 (포스팅만) ─────────────────────────── */}
            {postType === 'posting' && (
              <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">4</span>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">별점</h2>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="transition-transform hover:scale-110 active:scale-95"
                      >
                        <Star className={`w-10 h-10 transition-colors ${star <= (hoverRating || rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-100 text-gray-200'}`} />
                      </button>
                    ))}
                  </div>
                  {(hoverRating || rating) > 0 && (
                    <span className="text-sm font-bold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full">
                      {RATING_LABELS[hoverRating || rating]}
                    </span>
                  )}
                </div>
              </section>
            )}

            {/* ── STEP 5: 내용 ────────────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">
                    {postType === 'memo' ? '4' : '5'}
                  </span>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                    {postType === 'memo' ? '메모 내용' : '포스팅 내용'}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {/* 자동 길이 감지: 40자 기준 짧은/긴 포스팅 */}
                  {autoPostLength && (
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                      autoPostLength === '짧은 포스팅'
                        ? 'bg-blue-50 text-blue-600 border-blue-100'
                        : 'bg-gray-100 text-gray-900 border-gray-200'
                    }`}>
                      {autoPostLength}
                    </span>
                  )}
                  <span className={`text-xs tabular-nums font-medium ${content.length >= maxChars * 0.95 ? 'text-red-500' : 'text-gray-400'}`}>
                    {content.length} / {maxChars}
                  </span>
                </div>
              </div>

              <textarea
                ref={textareaRef}
                value={content}
                onChange={e => setContent(e.target.value.slice(0, maxChars))}
                placeholder={postType === 'memo'
                  ? `"${selected.title}"에 대한 짧은 메모\n\n✏️ 최대 ${maxChars}자`
                  : `"${selected.title}"을(를) 읽고 어떠셨나요?\n\n💡 150자 이하 → 짧은 로그\n   150자 초과 → 긴 로그`}
                rows={postType === 'memo' ? 3 : 6}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm leading-relaxed resize-none focus:bg-white focus:border-gray-500 focus:ring-2 focus:ring-gray-200 outline-none transition-all placeholder:text-gray-400"
              />

              {/* 자동 분류 안내 */}
              {autoPostLength === '짧은 포스팅' && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-500">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>40자 이하 → 짧은 포스팅으로 독서노트에 저장됩니다. {40 - content.length}자 이상 쓰면 긴 포스팅으로 전환돼요.</span>
                </div>
              )}

              {/* 스포일러 토글 */}
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-700">스포일러 포함</p>
                  <p className="text-xs text-gray-400 mt-0.5">켜면 내용이 흐리게 가려져요</p>
                </div>
                <button
                  onClick={() => setIsSpoiler(v => !v)}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${isSpoiler ? 'bg-gray-900' : 'bg-gray-200'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200 ${isSpoiler ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
            </section>

            {/* ── STEP 6: 태그 ────────────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-gray-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">
                    {postType === 'memo' ? '5' : '6'}
                  </span>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">태그</h2>
                </div>
                <span className="text-xs text-gray-400 font-medium">{tags.length} / 5</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {tags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-800 text-sm rounded-full border border-gray-200 font-medium">
                    #{tag}
                    <button onClick={() => setTags(prev => prev.filter(t => t !== tag))} className="text-gray-400 hover:text-gray-800 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {tags.length < 5 && (
                  <div className="inline-flex items-center border-2 border-dashed border-gray-200 rounded-full overflow-hidden focus-within:border-gray-500 transition-colors">
                    <span className="pl-3 text-gray-300 text-sm select-none">#</span>
                    <input
                      type="text"
                      placeholder="태그 입력"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value.replace(/[\s#]/g, ''))}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                      className="pl-0.5 pr-1 py-1.5 text-sm w-24 outline-none bg-transparent text-gray-700 placeholder:text-gray-300"
                    />
                    <button onClick={() => addTag()} className="pr-3 text-gray-300 hover:text-gray-700 transition-colors">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {tags.length < 5 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {[selected.genre, ...SUGGESTED_TAGS].filter(t => !tags.includes(t)).slice(0, 5).map(s => (
                    <button key={s} onClick={() => addTag(s)} className="text-xs text-gray-400 hover:text-gray-900 hover:bg-gray-100 px-2.5 py-1 rounded-full border border-gray-200 hover:border-gray-400 transition-all">
                      + {s}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* ── 공개 설정 + 제출 버튼 ───────────────────────────── */}
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              {/* 공개/비공개 토글 */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  {isPublic
                    ? <Globe className="w-4 h-4 text-green-500" />
                    : <Lock className="w-4 h-4 text-gray-400" />
                  }
                  <div>
                    <p className="text-sm font-semibold text-gray-700">
                      {isPublic ? '광장에 공개' : '나만 보기'}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {isPublic
                        ? postType === 'memo' ? '메모가 책 광장에 공개됩니다' : '포스팅이 책 광장에 공개됩니다'
                        : '나만 볼 수 있는 비공개 기록이에요'
                      }
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPublic(v => !v)}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${isPublic ? 'bg-green-500' : 'bg-gray-200'}`}
                >
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200 ${isPublic ? 'left-7' : 'left-1'}`} />
                </button>
              </div>

              {submitError && (
                <p className="text-sm text-red-500 bg-red-50 px-4 py-3 rounded-xl mb-3 border border-red-100">{submitError}</p>
              )}
              <div className="flex gap-3">
                <button
                  onClick={() => router.back()}
                  className="px-6 py-4 border-2 border-gray-200 rounded-2xl text-gray-500 font-semibold hover:bg-gray-50 hover:border-gray-300 transition-all text-sm"
                >
                  취소
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!canSubmit || submitting}
                  className={`flex-1 py-4 rounded-2xl font-bold text-base transition-all ${
                    canSubmit && !submitting
                      ? 'bg-gray-900 text-white hover:bg-gray-800 shadow-md hover:shadow-lg active:scale-[0.98]'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {submitting ? '저장 중...' : postType === 'memo'
                    ? (!content.trim() ? '✏️ 내용을 입력해주세요' : '메모 저장 🔖')
                    : (!rating ? '⭐ 별점을 선택해주세요' : !content.trim() ? '✏️ 내용을 입력해주세요' : '포스팅 올리기 ✨')
                  }
                </button>
              </div>
            </div>
          </>
        )}

        {/* ── 책 미선택 Empty State ──────────────────────────────── */}
        {!selected && (
          <div className="text-center py-16 text-gray-400">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-base font-medium text-gray-500 mb-1">책을 선택하면 글을 작성할 수 있어요</p>
            <p className="text-sm text-gray-400">위 검색창을 클릭해보세요</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function WritePage() {
  return (
    <Suspense fallback={
      <div className="max-w-3xl mx-auto px-6 py-20 text-center text-gray-400">
        <div className="text-4xl mb-4">📚</div>
        <p className="text-sm">로딩 중...</p>
      </div>
    }>
      <WritePageInner />
    </Suspense>
  );
}
