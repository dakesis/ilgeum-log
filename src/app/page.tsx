'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle, FileText, Star } from 'lucide-react';
import { hotTopicBooks, hotSwipeBooks, GENRES, mockBooks } from '@/lib/mock-data';
import { Book, Genre } from '@/types';

const INDICATORS = [
  { label: '💬 지금 가장 핫한 대화', color: 'bg-violet-500' },
  { label: '📖 지금 많이 읽히는 중', color: 'bg-red-500' },
  { label: '🔖 사람들이 담아두는 책', color: 'bg-amber-500' },
];

const GRADIENTS = [
  'from-violet-900 to-indigo-700',
  'from-rose-900 to-pink-700',
  'from-emerald-900 to-teal-700',
  'from-amber-900 to-orange-700',
  'from-slate-800 to-slate-600',
  'from-blue-900 to-cyan-700',
];

const QUOTES = [
  '살처럼 파고드는 문장들',
  '평범함이 결국 폭력이었다',
  '감정 없는 소년의 따뜻한 성장',
  '역사의 무게를 온몸으로 버텼다',
  'AI가 인간보다 더 인간적이었다',
  '그날의 기억은 끝나지 않았다',
];

// ─── Hot Topic (3열 그리드) ───────────────────────────────────────────────────
function HotTopicGrid() {
  return (
    <section className="py-6">
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
        실시간 핫 토픽
      </h2>
      <div className="grid grid-cols-3 gap-4">
        {hotTopicBooks.map((book, i) => (
          <Link
            key={book.id}
            href={`/book/${book.isbn}`}
            className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
            <div className="flex gap-3 p-4">
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-16 object-cover rounded-xl shadow shrink-0"
                style={{ height: '88px' }}
              />
              <div className="flex-1 min-w-0 py-0.5">
                <span className={`inline-flex items-center text-[10px] font-bold text-white px-2 py-0.5 rounded-full mb-1.5 ${INDICATORS[i].color}`}>
                  {INDICATORS[i].label}
                </span>
                <p className="font-bold text-sm text-gray-900 leading-tight truncate">{book.title}</p>
                <p className="text-xs text-gray-400 mb-2">{book.author}</p>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{book.logCount}</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{book.talkCount}</span>
                  <span className="flex items-center gap-1 text-amber-500"><Star className="w-3 h-3 fill-amber-400" />{book.avgRating}</span>
                </div>
              </div>
            </div>
            <div className="px-4 pb-4">
              <p className="text-xs text-gray-500 italic line-clamp-1 border-l-2 border-indigo-300 pl-2">
                &ldquo;{i === 0 ? '노벨상 이후 다시 읽으니 완전히 다른 책이었다' : i === 1 ? '가슴이 먹먹해서 한참을 멍하니 앉아있었다' : '감정을 모르는 소년에게서 감정을 배웠다'}&rdquo;
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ─── Genre Chips ──────────────────────────────────────────────────────────────
function GenreChips({ selected, onSelect }: { selected: Genre; onSelect: (g: Genre) => void }) {
  return (
    <div className="flex gap-2 py-4 flex-wrap border-t border-gray-100">
      {GENRES.map((genre) => (
        <button
          key={genre}
          onClick={() => onSelect(genre)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            selected === genre
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-white border border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
          }`}
        >
          {genre}
        </button>
      ))}
    </div>
  );
}

// ─── Hot Book Grid (3열) ──────────────────────────────────────────────────────
function HotBookGrid({ books }: { books: Book[] }) {
  return (
    <section className="pb-8">
      <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
        지금 가장 핫한 도서
      </h2>
      <div className="grid grid-cols-3 gap-4">
        {books.map((book, i) => (
          <Link
            key={book.id}
            href={`/book/${book.isbn}`}
            className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${GRADIENTS[i % GRADIENTS.length]} text-white shadow-lg hover:shadow-xl transition-shadow`}
            style={{ minHeight: '190px' }}
          >
            <div
              className="absolute inset-0 opacity-20 bg-cover bg-center"
              style={{ backgroundImage: `url(${book.coverUrl})`, filter: 'blur(12px)', transform: 'scale(1.1)' }}
            />
            <div className="relative p-4 flex gap-3 items-start">
              <img
                src={book.coverUrl}
                alt={book.title}
                className="w-16 object-cover rounded-xl shadow-lg shrink-0"
                style={{ height: '88px' }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest mb-1">#{i + 1} 이번 주 핫</p>
                <h3 className="font-bold text-base leading-tight mb-0.5 line-clamp-2">{book.title}</h3>
                <p className="text-xs text-white/70 mb-2">{book.author}</p>
                <blockquote className="text-xs text-white/80 italic border-l-2 border-white/40 pl-2 line-clamp-2 mb-2">
                  &ldquo;{QUOTES[i] ?? '꼭 읽어볼 만한 책'}&rdquo;
                </blockquote>
                <div className="flex items-center gap-2 text-xs text-white/70">
                  <span className="flex items-center gap-1"><FileText className="w-3 h-3" />로그 {book.logCount}</span>
                  <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />대화 {book.talkCount}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [selectedGenre, setSelectedGenre] = useState<Genre>('전체');

  const filteredBooks = selectedGenre === '전체'
    ? hotSwipeBooks
    : hotSwipeBooks.filter((b) => b.genre === selectedGenre);

  const displayBooks = filteredBooks.length > 0 ? filteredBooks : hotSwipeBooks;

  return (
    <div className="max-w-7xl mx-auto px-6">
      <HotTopicGrid />

      <GenreChips selected={selectedGenre} onSelect={setSelectedGenre} />

      <HotBookGrid books={displayBooks} />

      {/* All books grid */}
      <section className="pb-10">
        <h2 className="text-sm font-bold text-gray-700 mb-4">
          {selectedGenre === '전체' ? '모든 도서' : `${selectedGenre} 도서`}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {mockBooks
            .filter((b) => selectedGenre === '전체' || b.genre === selectedGenre)
            .map((book) => (
              <Link
                key={book.id}
                href={`/book/${book.isbn}`}
                className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-sm transition-shadow group"
              >
                <img src={book.coverUrl} alt={book.title} className="w-12 h-16 object-cover rounded-lg shadow-sm shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-gray-900 group-hover:text-indigo-600 truncate transition-colors">{book.title}</p>
                  <p className="text-xs text-gray-400 mb-1">{book.author}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span className="text-amber-500 font-medium">★ {book.avgRating}</span>
                    <span>로그 {book.logCount}</span>
                    <span>대화 {book.talkCount}</span>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                  book.genre === '소설' ? 'bg-violet-100 text-violet-700' :
                  book.genre === '경제경영' ? 'bg-green-100 text-green-700' :
                  'bg-blue-100 text-blue-700'
                }`}>{book.genre}</span>
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
