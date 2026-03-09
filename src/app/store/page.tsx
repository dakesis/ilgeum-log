'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, ShoppingCart, Trash2, CreditCard, ExternalLink } from 'lucide-react';
import { mockShelfBooks } from '@/lib/mock-data';
import type { ShelfBook } from '@/types';

// ─── 장바구니 아이템 ──────────────────────────────────────────────────────────
function CartItem({
  shelfBook,
  onRemove,
}: {
  shelfBook: ShelfBook;
  onRemove: () => void;
}) {
  const purchaseUrl = `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=${encodeURIComponent(shelfBook.book.title)}&SearchTarget=Book`;

  return (
    <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-2xl p-4 shadow-sm group">
      <img
        src={shelfBook.book.coverUrl}
        alt={shelfBook.book.title}
        className="w-14 h-20 object-cover rounded-xl shadow-sm shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-gray-900 leading-tight mb-0.5">{shelfBook.book.title}</p>
        <p className="text-xs text-gray-400 mb-1">{shelfBook.book.author} · {shelfBook.book.publisher}</p>
        <span className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-medium">
          {shelfBook.readStatus}
        </span>
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <a
          href={purchaseUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-800 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          구매하기
        </a>
        <button
          onClick={onRemove}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          제거
        </button>
      </div>
    </div>
  );
}

// ─── 상점 페이지 ──────────────────────────────────────────────────────────────
export default function StorePage() {
  // 담아둔 책 목록 (내서재에서 연결)
  const [cartBooks, setCartBooks] = useState<ShelfBook[]>(mockShelfBooks);

  const removeBook = (bookId: string) => {
    setCartBooks((prev) => prev.filter((sb) => sb.book.id !== bookId));
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">

      {/* ── 헤더 ─────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <ShoppingBag className="w-6 h-6 text-gray-900" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">상점</h1>
            <p className="text-sm text-gray-400 mt-0.5">담아둔 책을 바로 구매할 수 있어요</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-gray-400" />
          <span className="text-sm font-bold text-gray-700">{cartBooks.length}권</span>
        </div>
      </div>

      {/* ── 결제 안내 배너 ───────────────────────────────────────── */}
      <div className="mb-6 flex items-center gap-3 px-4 py-3 bg-amber-50 border border-amber-100 rounded-2xl">
        <CreditCard className="w-5 h-5 text-amber-500 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-amber-800">카드 결제 기능 준비 중</p>
          <p className="text-xs text-amber-600 mt-0.5">현재는 외부 서점 링크로 연결됩니다. 추후 앱 내 직접 결제가 가능해질 예정이에요.</p>
        </div>
      </div>

      {/* ── 광고 배너 ────────────────────────────────────────────── */}
      <div className="mb-6 px-4 py-3 bg-gray-50 border border-dashed border-gray-200 rounded-2xl flex items-center justify-between">
        <div>
          <span className="text-[9px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium mr-2">광고</span>
          <span className="text-xs text-gray-400">파트너 서점 광고 배너 영역</span>
        </div>
        <span className="text-[10px] text-gray-300">광고 문의</span>
      </div>

      {/* ── 장바구니 목록 ────────────────────────────────────────── */}
      {cartBooks.length > 0 ? (
        <div className="space-y-3">
          {cartBooks.map((sb) => (
            <CartItem
              key={sb.book.id}
              shelfBook={sb}
              onRemove={() => removeBook(sb.book.id)}
            />
          ))}

          {/* 일괄 구매 */}
          <div className="mt-6 bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-600">총 {cartBooks.length}권</span>
              <span className="text-sm font-bold text-gray-900">알라딘 검색으로 연결</span>
            </div>
            <a
              href="https://www.aladin.co.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-800 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              알라딘에서 전체 둘러보기
            </a>
            <p className="text-[10px] text-gray-300 text-center mt-2">
              * 추후 앱 내 결제로 업데이트 예정
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-24 text-gray-400">
          <ShoppingCart className="w-10 h-10 mx-auto mb-3 text-gray-200" />
          <p className="text-sm font-medium">담아둔 책이 없어요</p>
          <p className="text-xs mt-1">책 페이지에서 &apos;담아두기&apos;를 눌러보세요</p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-full hover:bg-gray-800 transition-colors"
          >
            책 둘러보기
          </Link>
        </div>
      )}

    </div>
  );
}
