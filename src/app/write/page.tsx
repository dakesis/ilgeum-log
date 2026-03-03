'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Star, X, Plus, ChevronLeft, Check, AlertCircle, BookOpen } from 'lucide-react';
import { mockBooks } from '@/lib/mock-data';
import type { Book, ReadStatus } from '@/types';

const READ_STATUS_OPTIONS: { value: ReadStatus; label: string; emoji: string }[] = [
  { value: '읽음', label: '읽음', emoji: '📖' },
  { value: '읽는 중', label: '읽는 중', emoji: '🔖' },
  { value: '읽고 싶음', label: '읽고 싶음', emoji: '💭' },
];

const RATING_LABELS = ['', '별로예요', '그저 그래요', '괜찮아요', '좋아요', '최고예요'];

const SUGGESTED_TAGS = ['한국문학', '추천', '완독', '재독', '올해의책', '감동'];

function WritePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // ─── Book Search ───────────────────────────────────────────────
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Book[]>(mockBooks.slice(0, 6));
  const [showResults, setShowResults] = useState(false);
  const [selected, setSelected] = useState<Book | null>(null);

  // ─── Form Fields ────────────────────────────────────────────────
  const [readStatus, setReadStatus] = useState<ReadStatus>('읽음');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [content, setContent] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // URL 쿼리로 책 pre-select (책 상세 페이지에서 넘어올 때)
  useEffect(() => {
    const isbn = searchParams.get('isbn');
    if (isbn) {
      const book = mockBooks.find(b => b.isbn === isbn);
      if (book) selectBook(book);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 검색 필터링
  useEffect(() => {
    if (query.trim().length < 1) {
      setResults(mockBooks.slice(0, 6));
      return;
    }
    const q = query.toLowerCase();
    setResults(
      mockBooks.filter(
        b =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.publisher.toLowerCase().includes(q)
      )
    );
  }, [query]);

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

  const isLong = content.length > 150;
  const canSubmit = selected !== null && rating > 0 && content.trim().length > 0;

  const handleSubmit = () => {
    if (!canSubmit) return;
    setSubmitted(true);
    setTimeout(() => router.push('/'), 2200);
  };

  // ─── 제출 완료 화면 ─────────────────────────────────────────────
  if (submitted && selected) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-24 flex flex-col items-center text-center">
        <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-indigo-600" strokeWidth={3} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">로그가 남겨졌어요! ✨</h2>
        <p className="text-gray-400 mb-10 text-sm">잠시 후 홈으로 이동합니다...</p>
        <div className="flex items-center gap-4 bg-white border border-gray-200 rounded-2xl px-6 py-5 shadow-sm">
          <img
            src={selected.coverUrl}
            alt={selected.title}
            className="w-14 h-20 object-cover rounded-lg shadow flex-shrink-0"
          />
          <div className="text-left">
            <p className="font-bold text-gray-900 text-base">{selected.title}</p>
            <p className="text-sm text-gray-400 mt-0.5">{selected.author}</p>
            <div className="flex items-center gap-0.5 mt-2">
              {[1, 2, 3, 4, 5].map(s => (
                <Star
                  key={s}
                  className={`w-4 h-4 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-100 text-gray-200'}`}
                />
              ))}
              <span className="text-xs text-amber-600 ml-1.5 font-medium">{RATING_LABELS[rating]}</span>
            </div>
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
          <h1 className="text-2xl font-bold text-gray-900">로그 남기기</h1>
          <p className="text-sm text-gray-400 mt-0.5">읽은 책의 감상을 기록해보세요</p>
        </div>
      </div>

      <div className="space-y-5">
        {/* ── STEP 1: 책 선택 ──────────────────────────────────── */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">
              1
            </span>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">책 선택</h2>
          </div>

          {selected ? (
            /* 선택된 책 카드 */
            <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-indigo-50 to-violet-50 rounded-xl border border-indigo-100">
              <img
                src={selected.coverUrl}
                alt={selected.title}
                className="w-14 h-20 object-cover rounded-lg shadow-sm flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 text-lg leading-tight">{selected.title}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {selected.author} &middot; {selected.publisher}
                </p>
                <span className="inline-block mt-2 text-xs bg-white text-indigo-600 px-2.5 py-0.5 rounded-full border border-indigo-100 font-medium">
                  {selected.genre}
                </span>
              </div>
              <button
                onClick={clearBook}
                title="다른 책 선택"
                className="p-2 rounded-xl hover:bg-white text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* 검색창 */
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="책 제목, 저자명으로 검색 (카카오 API 연동 예정)"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onFocus={() => setShowResults(true)}
                  onBlur={() => setTimeout(() => setShowResults(false), 200)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none text-sm transition-all"
                />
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
                      <div className="px-4 py-2 text-xs font-semibold text-gray-400 border-b border-gray-100 bg-gray-50">
                        {query ? `"${query}" 검색 결과 ${results.length}건` : '인기 도서'}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                        {results.map(book => (
                          <button
                            key={book.id}
                            onMouseDown={() => selectBook(book)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 text-left transition-colors"
                          >
                            <img
                              src={book.coverUrl}
                              alt={book.title}
                              className="w-9 h-12 object-cover rounded-md flex-shrink-0 shadow-sm"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">{book.title}</p>
                              <p className="text-xs text-gray-400 mt-0.5">
                                {book.author} &middot; {book.publisher}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1 flex-shrink-0">
                              <span className="text-[11px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                {book.genre}
                              </span>
                              <span className="text-[10px] text-gray-400">
                                로그 {book.logCount}
                              </span>
                            </div>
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
            {/* ── STEP 2: 독서 상태 ──────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">
                  2
                </span>
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">독서 상태</h2>
              </div>
              <div className="flex gap-3">
                {READ_STATUS_OPTIONS.map(({ value, label, emoji }) => (
                  <button
                    key={value}
                    onClick={() => setReadStatus(value)}
                    className={`flex-1 py-3 rounded-xl text-sm font-semibold border-2 transition-all ${
                      readStatus === value
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : 'bg-white border-gray-200 text-gray-500 hover:border-indigo-200 hover:text-indigo-600'
                    }`}
                  >
                    <span className="mr-1.5">{emoji}</span>
                    {label}
                  </button>
                ))}
              </div>
            </section>

            {/* ── STEP 3: 별점 ────────────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">
                  3
                </span>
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
                      <Star
                        className={`w-10 h-10 transition-colors ${
                          star <= (hoverRating || rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-gray-100 text-gray-200'
                        }`}
                      />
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

            {/* ── STEP 4: 로그 내용 ───────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">
                    4
                  </span>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">로그 내용</h2>
                </div>
                <div className="flex items-center gap-2">
                  {content.length > 0 && (
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                        isLong
                          ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
                          : 'bg-amber-50 text-amber-600 border-amber-100'
                      }`}
                    >
                      {isLong ? '긴 로그' : '짧은 로그'}
                    </span>
                  )}
                  <span
                    className={`text-xs tabular-nums font-medium ${
                      content.length >= 950 ? 'text-red-500' : 'text-gray-400'
                    }`}
                  >
                    {content.length} / 1000
                  </span>
                </div>
              </div>

              <textarea
                ref={textareaRef}
                value={content}
                onChange={e => setContent(e.target.value.slice(0, 1000))}
                placeholder={`"${selected.title}"을(를) 읽고 어떠셨나요?\n\n💡 150자 이하 → 짧은 로그 (한 줄로 표시)\n   150자 초과 → 긴 로그 (접힌 상태로 표시)`}
                rows={6}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm leading-relaxed resize-none focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-gray-400"
              />

              {/* 글자수 / 로그 타입 안내 */}
              {content.length > 0 && content.length <= 150 && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{150 - content.length}자 더 작성하면 긴 로그가 됩니다</span>
                </div>
              )}
              {isLong && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-indigo-500">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>긴 로그로 저장됩니다 · 피드에서 &lsquo;더 보기&rsquo; 버튼과 함께 표시돼요</span>
                </div>
              )}

              {/* 스포일러 토글 */}
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-700">스포일러 포함</p>
                  <p className="text-xs text-gray-400 mt-0.5">켜면 로그 내용이 흐리게 가려져요</p>
                </div>
                <button
                  onClick={() => setIsSpoiler(v => !v)}
                  aria-label="스포일러 토글"
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                    isSpoiler ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200 ${
                      isSpoiler ? 'left-7' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </section>

            {/* ── STEP 5: 태그 ────────────────────────────────────── */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 bg-indigo-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold shrink-0">
                    5
                  </span>
                  <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">태그</h2>
                </div>
                <span className="text-xs text-gray-400 font-medium">{tags.length} / 5</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {tags.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 text-sm rounded-full border border-indigo-100 font-medium"
                  >
                    #{tag}
                    <button
                      onClick={() => setTags(prev => prev.filter(t => t !== tag))}
                      className="text-indigo-300 hover:text-indigo-700 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {tags.length < 5 && (
                  <div className="inline-flex items-center border-2 border-dashed border-gray-200 rounded-full overflow-hidden focus-within:border-indigo-300 transition-colors">
                    <span className="pl-3 text-gray-300 text-sm select-none">#</span>
                    <input
                      type="text"
                      placeholder="태그 입력"
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value.replace(/[\s#]/g, ''))}
                      onKeyDown={e => {
                        if (e.key === 'Enter') { e.preventDefault(); addTag(); }
                      }}
                      className="pl-0.5 pr-1 py-1.5 text-sm w-24 outline-none bg-transparent text-gray-700 placeholder:text-gray-300"
                    />
                    <button
                      onClick={() => addTag()}
                      className="pr-3 text-gray-300 hover:text-indigo-500 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* 추천 태그 */}
              {tags.length < 5 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {[selected.genre, ...SUGGESTED_TAGS]
                    .filter(t => !tags.includes(t))
                    .slice(0, 5)
                    .map(s => (
                      <button
                        key={s}
                        onClick={() => addTag(s)}
                        className="text-xs text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 px-2.5 py-1 rounded-full border border-gray-200 hover:border-indigo-200 transition-all"
                      >
                        + {s}
                      </button>
                    ))}
                </div>
              )}
            </section>

            {/* ── 제출 버튼 ───────────────────────────────────────── */}
            <div className="flex gap-3 pb-10">
              <button
                onClick={() => router.back()}
                className="px-6 py-4 border-2 border-gray-200 rounded-2xl text-gray-500 font-semibold hover:bg-gray-50 hover:border-gray-300 transition-all text-sm"
              >
                취소
              </button>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={`flex-1 py-4 rounded-2xl font-bold text-base transition-all ${
                  canSubmit
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg active:scale-[0.98]'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {!rating
                  ? '⭐ 별점을 선택해주세요'
                  : !content.trim()
                  ? '✏️ 내용을 입력해주세요'
                  : '로그 남기기 ✨'}
              </button>
            </div>
          </>
        )}

        {/* ── 책 미선택 Empty State ──────────────────────────────── */}
        {!selected && (
          <div className="text-center py-16 text-gray-400">
            <div className="text-6xl mb-4">📚</div>
            <p className="text-base font-medium text-gray-500 mb-1">
              책을 선택하면 로그를 작성할 수 있어요
            </p>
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
