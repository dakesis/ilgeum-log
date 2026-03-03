'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { BookmarkPlus, PenLine, MessageSquare, ChevronDown, ChevronUp, Heart, Bookmark, MessageCircle } from 'lucide-react';
import { mockBooks, mockPosts, mockComments, bookSidebarData } from '@/lib/mock-data';
import Badge from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';
import { Post } from '@/types';

// ─── Log Card (시간순 고정, 인기순 없음) ──────────────────────────────────────
function LogCard({ post }: { post: Post }) {
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const isLong = post.logType === 'long';
  const PREVIEW_CHARS = 150;

  const cardBorder =
    post.badge === '1st' ? 'card-1st' :
    post.badge === 'early' ? 'card-early' : 'border border-gray-100';

  return (
    <article className={`bg-white rounded-2xl p-4 ${cardBorder}`}>
      {/* Author row */}
      <div className="flex items-center gap-2.5 mb-3">
        <img src={post.author.avatarUrl} alt={post.author.nickname} className="w-8 h-8 rounded-full" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-gray-900">{post.author.nickname}</span>
            {post.badge && <Badge type={post.badge} size="sm" />}
          </div>
          <p className="text-[11px] text-gray-400">{formatDate(post.createdAt)} · {post.readStatus}</p>
        </div>
        <div className="flex items-center gap-0.5">
          {[1,2,3,4,5].map((s) => (
            <span key={s} className={`text-xs ${post.rating >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
          ))}
        </div>
      </div>

      {/* Summary (always visible) */}
      <p className="text-sm font-medium text-gray-800 italic mb-2 border-l-3 border-indigo-400 pl-3 leading-relaxed"
        style={{ borderLeftWidth: '3px', borderLeftColor: '#818cf8' }}>
        &ldquo;{post.summary}&rdquo;
      </p>

      {/* Content (long log with expand) */}
      {isLong && (
        <>
          <p className={`text-sm text-gray-600 leading-relaxed whitespace-pre-line ${!expanded ? 'line-clamp-3' : ''}`}>
            {post.content}
          </p>
          {post.content.length > PREVIEW_CHARS && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-indigo-600 font-medium mt-1.5 hover:text-indigo-700"
            >
              {expanded ? <><ChevronUp className="w-3.5 h-3.5" />접기</> : <><ChevronDown className="w-3.5 h-3.5" />더 보기</>}
            </button>
          )}
        </>
      )}

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-[11px] text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">#{tag}</span>
          ))}
        </div>
      )}

      {/* 반응 버튼 + 로그 타입 */}
      <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-gray-50">
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
          isLong ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
        }`}>
          {isLong ? '긴 로그' : '짧은 로그'}
        </span>
        <div className="flex items-center gap-2 ml-auto">
          {/* 공감해요 */}
          <button
            onClick={() => setLiked(!liked)}
            className={`flex items-center gap-1 text-xs font-medium transition-colors ${
              liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500' : ''}`} />
            {post.likes + (liked ? 1 : 0)}
          </button>
          {/* 담아두기 */}
          <button
            onClick={() => setBookmarked(!bookmarked)}
            className={`flex items-center gap-1 text-xs font-medium transition-colors ${
              bookmarked ? 'text-indigo-500' : 'text-gray-400 hover:text-indigo-400'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-indigo-500' : ''}`} />
            담아두기
          </button>
          {/* 얘기 나눠요 */}
          <button
            onClick={() => setShowComments(!showComments)}
            className={`flex items-center gap-1 text-xs font-medium transition-colors ${
              showComments ? 'text-indigo-600' : 'text-gray-400 hover:text-indigo-400'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            얘기 나눠요 {post.commentCount}
          </button>
        </div>
      </div>

      {/* 인라인 댓글 패널 */}
      {showComments && (
        <div className="mt-3 pt-3 border-t border-gray-100 bg-gray-50 -mx-4 -mb-4 px-4 pb-4 rounded-b-2xl">
          <p className="text-[11px] text-gray-400 mb-2">댓글 {post.commentCount}개</p>
          <div className="flex gap-2">
            <img src="https://api.dicebear.com/7.x/thumbs/svg?seed=bookmarker" alt="" className="w-6 h-6 rounded-full shrink-0" />
            <input
              type="text"
              placeholder="댓글을 남겨보세요..."
              className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-300 bg-white"
            />
          </div>
        </div>
      )}
    </article>
  );
}

// ─── Discussion Thread (공용 대화) ─────────────────────────────────────────────
function DiscussionThread({ bookId }: { bookId: string }) {
  const [spoilerRevealed, setSpoilerRevealed] = useState<Record<string, boolean>>({});
  const [commentText, setCommentText] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const comments = mockComments.filter((c) => c.bookId === bookId);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-4">
        <MessageSquare className="w-4 h-4 text-indigo-500" />
        책 대화 {comments.length}개
        <span className="ml-auto text-[10px] font-normal text-gray-400">읽은 사람, 읽는 중, 아직 안 읽은 사람 모두 참여 가능</span>
      </h3>

      {/* Comment input */}
      <div className="flex gap-2.5 mb-5">
        <img src="https://api.dicebear.com/7.x/thumbs/svg?seed=bookmarker" alt="" className="w-7 h-7 rounded-full shrink-0 mt-0.5" />
        <div className="flex-1">
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="이 책에 대해 이야기해보세요..."
            rows={2}
            className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-300 resize-none"
          />
          <div className="flex items-center gap-3 mt-1.5">
            <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
              <input type="checkbox" checked={isSpoiler} onChange={(e) => setIsSpoiler(e.target.checked)} className="accent-indigo-600" />
              스포일러 포함
            </label>
            <select className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-gray-500 focus:outline-none">
              <option>읽음</option>
              <option>읽는 중</option>
              <option>아직 안 읽음</option>
            </select>
            <button className="ml-auto px-4 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-full hover:bg-indigo-700 transition-colors">
              등록
            </button>
          </div>
        </div>
      </div>

      {/* Comment list — 시간순 고정 */}
      <ul className="space-y-4">
        {comments.map((comment) => (
          <li key={comment.id}>
            <div className="flex gap-2.5">
              <img src={comment.author.avatarUrl} alt="" className="w-7 h-7 rounded-full shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-gray-800">{comment.author.nickname}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                    comment.readStatus === '읽음' ? 'bg-green-100 text-green-700' :
                    comment.readStatus === '읽는 중' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-500'
                  }`}>{comment.readStatus}</span>
                  <span className="text-[11px] text-gray-400 ml-auto">{formatDate(comment.createdAt)}</span>
                </div>

                {comment.isSpoiler && !spoilerRevealed[comment.id] ? (
                  <div
                    className="text-sm bg-gray-200 text-transparent rounded-xl px-3 py-2 cursor-pointer select-none hover:opacity-80 transition relative overflow-hidden"
                    style={{ userSelect: 'none' }}
                    onClick={() => setSpoilerRevealed((p) => ({ ...p, [comment.id]: true }))}
                  >
                    <span className="opacity-0">{comment.content}</span>
                    <span className="absolute inset-0 flex items-center justify-center text-gray-600 text-xs font-medium">
                      🚨 스포일러 — 탭해서 보기
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-gray-700 leading-relaxed">{comment.content}</p>
                )}

                <button className="text-xs text-gray-400 hover:text-indigo-600 mt-1.5 transition-colors">↩ 답글</button>
              </div>
            </div>

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <ul className="ml-9 mt-2.5 space-y-3 border-l-2 border-gray-100 pl-3">
                {comment.replies.map((reply) => (
                  <li key={reply.id} className="flex gap-2">
                    <img src={reply.author.avatarUrl} alt="" className="w-6 h-6 rounded-full shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-xs font-semibold text-gray-800">{reply.author.nickname}</span>
                        <span className="text-[11px] text-gray-400">{formatDate(reply.createdAt)}</span>
                      </div>
                      <p className="text-xs text-gray-700">{reply.content}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Book Page ────────────────────────────────────────────────────────────────
export default function BookPage({ params }: { params: Promise<{ isbn: string }> }) {
  const { isbn } = use(params);
  const book = mockBooks.find((b) => b.isbn === isbn) ?? mockBooks[0];
  // 로그 피드: 시간순 고정 (인기순 없음 — 핵심 철학)
  const logs = mockPosts
    .filter((p) => p.book.id === book.id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const firstLog = logs.find((p) => p.badge === '1st');
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-6">
      {/* Book header (full width) */}
      <div className="bg-white border border-gray-100 rounded-2xl px-8 py-6 my-6 shadow-sm">
        <div className="flex gap-6 items-start">
          <img
            src={book.coverUrl}
            alt={book.title}
            className="w-32 h-44 object-cover rounded-2xl shadow-lg shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1">{book.genre}</p>
            <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-1">{book.title}</h1>
            <p className="text-sm text-gray-400 mb-4">{book.author} · {book.publisher} · {book.publishedAt.slice(0, 4)}</p>

            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <span className="text-amber-500 font-bold text-base">★ {book.avgRating}</span>
              <span>읽음 {book.readerCount}명</span>
              <span>로그 {book.logCount}</span>
              <span>대화 {book.talkCount}</span>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-gray-400">독서 현황</span>
              <div className="flex gap-1">
                {(['읽음', '읽는 중', '담아둠'] as const).map((status) => (
                  <button key={status} className="text-xs px-3 py-1 border border-gray-200 rounded-full text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors">
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                href="/write"
                className="flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <PenLine className="w-4 h-4" />
                로그 남기기
              </Link>
              <button
                onClick={() => setBookmarked(!bookmarked)}
                className={`flex items-center gap-1.5 px-4 py-2.5 border rounded-xl text-sm font-medium transition-all ${
                  bookmarked ? 'bg-indigo-50 border-indigo-400 text-indigo-600' : 'border-gray-200 text-gray-500 hover:border-indigo-300'
                }`}
              >
                <BookmarkPlus className="w-4 h-4" />
                {bookmarked ? '담아둠' : '담아두기'}
              </button>
              <Link
                href="#discussion"
                className="flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-500 hover:border-indigo-300 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                대화
              </Link>
            </div>
          </div>

          {/* 1st Reader badge (right side) */}
          {firstLog && (
            <div className="shrink-0 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-center gap-3">
              <span className="text-2xl">👑</span>
              <div>
                <p className="text-xs font-bold text-amber-700">1st Reader</p>
                <p className="text-xs text-amber-600">{firstLog.author.nickname}님이<br />최초 로그를 남겼어요</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CTA if no logs */}
      {logs.length === 0 && (
        <div className="mb-6 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-8 text-center">
          <p className="text-3xl mb-2">👑</p>
          <p className="font-bold text-gray-800 mb-1">이 책의 첫 로그를 남겨보세요!</p>
          <p className="text-xs text-gray-500 mb-3">1st Reader 뱃지를 획득하세요</p>
          <Link href="/write" className="inline-block px-5 py-2 bg-amber-500 text-white text-sm font-bold rounded-full hover:bg-amber-600 transition-colors">
            지금 로그 남기기
          </Link>
        </div>
      )}

      {/* 2단 레이아웃: 로그 피드 / 책 대화 */}
      <div className="grid grid-cols-5 gap-6 pb-10">
        {/* 왼쪽: 로그 피드 */}
        <div className="col-span-3">
          {logs.length > 0 && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-gray-800">로그 {logs.length}개</h2>
                <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-1 rounded-full">시간순 · 변경 불가</span>
              </div>
              <div className="space-y-3">
                {logs.map((post) => <LogCard key={post.id} post={post} />)}
              </div>
            </>
          )}
        </div>

        {/* 오른쪽: 사이드 정보 + 책 대화 */}
        <div className="col-span-2 space-y-4" id="discussion">

          {/* 독서 현황 */}
          {(() => {
            const sidebar = bookSidebarData[book.id];
            if (!sidebar) return null;
            return (
              <>
                <div className="bg-white border border-gray-100 rounded-2xl p-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">독서 현황</h3>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: '읽음', value: sidebar.readCount, color: 'text-green-600 bg-green-50' },
                      { label: '읽는 중', value: sidebar.readingCount, color: 'text-blue-600 bg-blue-50' },
                      { label: '담아둔', value: sidebar.wantCount, color: 'text-amber-600 bg-amber-50' },
                    ].map(({ label, value, color }) => (
                      <div key={label} className={`${color} rounded-xl py-2`}>
                        <p className="text-lg font-bold">{value}</p>
                        <p className="text-[10px] font-medium">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 담아간 문장 */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">사람들이 담아간 문장</h3>
                  <ul className="space-y-2.5">
                    {sidebar.savedQuotes.slice(0, 3).map((q, i) => (
                      <li key={i} className="text-xs text-gray-700 italic border-l-2 border-indigo-300 pl-3 leading-relaxed">
                        &ldquo;{q}&rdquo;
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 분위기 태그 */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">분위기 태그</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {sidebar.moodTags.map((tag) => (
                      <span key={tag} className="text-xs px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-full font-medium border border-indigo-100">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 같이 읽힌 책 */}
                <div className="bg-white border border-gray-100 rounded-2xl p-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">같이 읽힌 책</h3>
                  <div className="space-y-2">
                    {sidebar.coReadBookIds.slice(0, 3).map((bid) => {
                      const b = mockBooks.find(x => x.id === bid);
                      if (!b) return null;
                      return (
                        <Link key={bid} href={`/book/${b.isbn}`}
                          className="flex items-center gap-2.5 group"
                        >
                          <img src={b.coverUrl} alt={b.title} className="w-8 h-11 object-cover rounded-lg shadow-sm shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-800 group-hover:text-indigo-600 truncate transition-colors">{b.title}</p>
                            <p className="text-[10px] text-gray-400">{b.author}</p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </>
            );
          })()}

          {/* 책 대화 */}
          <div>
            <h2 className="text-sm font-bold text-gray-800 mb-4">책 대화</h2>
            <DiscussionThread bookId={book.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
