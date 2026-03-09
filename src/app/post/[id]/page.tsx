'use client';

import { use, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, ChevronRight, ChevronDown, ChevronUp, ShoppingBag, ArrowLeft } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface KakaoUser { id: string; nickname: string; avatarUrl: string; }
function readKakaoUser(): KakaoUser | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/kakao_user=([^;]+)/);
  if (!match) return null;
  try { return JSON.parse(decodeURIComponent(match[1])); } catch { /* */ }
  try { return JSON.parse(match[1]); } catch { return null; }
}

interface PostData {
  id: string; user_id: string; book_isbn: string;
  post_type: 'posting' | 'memo'; content: string;
  title: string | null; rating: number | null;
  read_status: string; tags: string[]; is_spoiler: boolean;
  is_public: boolean; is_first_reader: boolean;
  like_count: number; created_at: string;
  profiles: { id: string; nickname: string; avatar_url: string | null } | null;
  books: { isbn: string; title: string; author: string; publisher: string | null; cover_url: string | null; published_at: string | null } | null;
}

interface CommentData {
  id: string; post_id: string; user_id: string; parent_id: string | null;
  content: string; is_spoiler: boolean; like_count: number; created_at: string;
  profiles: { id: string; nickname: string; avatar_url: string | null } | null;
  replies: CommentData[];
}

// ── 댓글 아이템 ───────────────────────────────────────────────────────────────
function CommentItem({ comment, postId, onRefresh }: { comment: CommentData; postId: string; onRefresh: () => void }) {
  const [spoilerRevealed, setSpoilerRevealed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment.like_count);

  const nickname = comment.profiles?.nickname ?? '독자';
  const avatarUrl = comment.profiles?.avatar_url || `https://api.dicebear.com/7.x/thumbs/svg?seed=${comment.user_id}`;

  const handleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => newLiked ? prev + 1 : Math.max(0, prev - 1));
    try {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetType: 'post_comment', targetId: comment.id }),
      });
      if (res.status === 401) {
        setLiked(!newLiked);
        setLikeCount(prev => newLiked ? Math.max(0, prev - 1) : prev + 1);
        alert('로그인 후 좋아요를 누를 수 있어요');
      } else {
        const d = await res.json();
        setLiked(d.liked); setLikeCount(d.likeCount);
      }
    } catch {
      setLiked(!newLiked);
      setLikeCount(prev => newLiked ? Math.max(0, prev - 1) : prev + 1);
    }
  };

  const handleReplySubmit = async () => {
    if (!replyText.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ postId, content: replyText.trim(), parentId: comment.id }),
      });
      if (res.status === 401) { alert('로그인 후 답글을 남길 수 있어요'); return; }
      if (res.ok) { setReplyText(''); setReplyOpen(false); onRefresh(); }
    } finally { setSubmitting(false); }
  };

  return (
    <div className="flex gap-3">
      <img src={avatarUrl} alt="" className="w-8 h-8 rounded-full shrink-0 mt-0.5" />
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-gray-800">{nickname}</span>
          <span className="text-xs text-gray-400 ml-auto">{formatDate(comment.created_at)}</span>
        </div>

        {comment.is_spoiler && !spoilerRevealed ? (
          <div
            className="text-sm bg-gray-200 text-transparent rounded-lg px-3 py-2 cursor-pointer select-none relative overflow-hidden"
            onClick={() => setSpoilerRevealed(true)}
          >
            <span className="opacity-0">{comment.content}</span>
            <span className="absolute inset-0 flex items-center justify-center text-gray-600 text-xs font-medium">🚨 스포일러 — 클릭해서 보기</span>
          </div>
        ) : (
          <p className="text-sm text-gray-700 leading-relaxed">{comment.content}</p>
        )}

        <div className="flex items-center gap-3 mt-1.5">
          <button
            onClick={handleLike}
            className={`flex items-center gap-0.5 text-xs transition-colors ${liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500' : ''}`} />
            {likeCount}
          </button>
          <button onClick={() => setReplyOpen(!replyOpen)} className="text-xs text-gray-400 hover:text-gray-700 transition-colors">
            ↩ 답글
          </button>
        </div>

        {replyOpen && (
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              placeholder="답글을 입력하세요..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleReplySubmit(); }}
              autoFocus
              className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-400"
            />
            <button
              onClick={handleReplySubmit}
              disabled={submitting || !replyText.trim()}
              className="px-3 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-800 disabled:opacity-40 transition-colors"
            >
              등록
            </button>
          </div>
        )}

        {comment.replies.length > 0 && (
          <div className="mt-3 space-y-3 border-l-2 border-gray-100 pl-3">
            {comment.replies.map(reply => {
              const rNickname = reply.profiles?.nickname ?? '독자';
              const rAvatar = reply.profiles?.avatar_url || `https://api.dicebear.com/7.x/thumbs/svg?seed=${reply.user_id}`;
              return (
                <div key={reply.id} className="flex gap-2">
                  <img src={rAvatar} alt="" className="w-7 h-7 rounded-full shrink-0" />
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs font-semibold text-gray-800">{rNickname}</span>
                      <span className="text-[11px] text-gray-400">{formatDate(reply.created_at)}</span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed">{reply.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Post Detail Page ──────────────────────────────────────────────────────────
export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [post, setPost] = useState<PostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [kakaoUser, setKakaoUser] = useState<KakaoUser | null>(null);

  useEffect(() => { setKakaoUser(readKakaoUser()); }, []);

  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .then(r => r.json())
      .then(d => { if (d.post) { setPost(d.post); setLikeCount(d.post.like_count); } })
      .finally(() => setLoading(false));
  }, [id]);

  const fetchComments = useCallback(async () => {
    setCommentsLoading(true);
    fetch(`/api/comments?postId=${id}`)
      .then(r => r.json())
      .then(d => setComments(d.comments ?? []))
      .finally(() => setCommentsLoading(false));
  }, [id]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  const handleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => newLiked ? prev + 1 : Math.max(0, prev - 1));
    try {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetType: 'post', targetId: id }),
      });
      if (res.status === 401) {
        setLiked(!newLiked);
        setLikeCount(prev => newLiked ? Math.max(0, prev - 1) : prev + 1);
        alert('로그인 후 좋아요를 누를 수 있어요');
      } else {
        const d = await res.json();
        setLiked(d.liked); setLikeCount(d.likeCount);
      }
    } catch {
      setLiked(!newLiked);
      setLikeCount(prev => newLiked ? Math.max(0, prev - 1) : prev + 1);
    }
  };

  const handleCommentSubmit = async () => {
    if (!commentText.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ postId: id, content: commentText.trim(), isSpoiler }),
      });
      if (res.status === 401) { alert('로그인 후 댓글을 남길 수 있어요'); return; }
      if (res.ok) { setCommentText(''); setIsSpoiler(false); await fetchComments(); }
    } finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-4xl mb-3">😢</p>
        <p className="text-gray-500">포스팅을 찾을 수 없어요</p>
        <Link href="/" className="mt-4 inline-block text-sm text-gray-700 underline">홈으로</Link>
      </div>
    );
  }

  const nickname = post.profiles?.nickname ?? '독자';
  const avatarUrl = post.profiles?.avatar_url || `https://api.dicebear.com/7.x/thumbs/svg?seed=${post.user_id}`;
  const book = post.books;
  const isLong = post.content.length > 300;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* 브레드크럼 */}
      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4 flex-wrap">
        <Link href="/" className="hover:text-gray-700 flex items-center gap-0.5">
          <ArrowLeft className="w-3.5 h-3.5" />홈
        </Link>
        {book && (
          <>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <Link href={`/book/${book.isbn}`} className="hover:text-gray-700 truncate max-w-[200px]">{book.title}</Link>
          </>
        )}
      </div>

      {/* 메인 카드 */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-5">
        {/* 책 + 저자 정보 */}
        {book && (
          <div className="flex gap-4 sm:gap-6 p-4 sm:p-6 border-b border-gray-100">
            <Link href={`/book/${book.isbn}`} className="shrink-0">
              {book.cover_url
                ? <img src={book.cover_url} alt={book.title} className="w-20 sm:w-24 h-28 sm:h-36 object-cover rounded-xl shadow-md hover:shadow-lg transition-shadow" />
                : <div className="w-20 sm:w-24 h-28 sm:h-36 bg-gray-100 rounded-xl flex items-center justify-center text-2xl">📚</div>
              }
            </Link>
            <div className="flex-1 min-w-0">
              <Link href={`/book/${book.isbn}`} className="hover:underline">
                <h2 className="text-base sm:text-lg font-bold text-gray-900 font-serif-kr leading-tight mb-0.5">{book.title}</h2>
              </Link>
              <p className="text-xs text-gray-500 mb-3">{book.author}{book.publisher ? ` · ${book.publisher}` : ''}</p>

              {post.rating && (
                <div className="flex items-center gap-0.5 mb-3">
                  {[1,2,3,4,5].map(s => (
                    <span key={s} className={`text-sm ${(post.rating ?? 0) >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <img src={avatarUrl} alt={nickname} className="w-8 h-8 rounded-full border border-gray-100" />
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-gray-900">{nickname}</p>
                    {post.is_first_reader && (
                      <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold">👑 1st</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">{formatDate(post.created_at)} · {post.read_status}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 포스팅 본문 */}
        <div className="p-4 sm:p-6">
          {post.title && (
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 font-serif-kr">{post.title}</h1>
          )}

          <div className={`text-sm text-gray-700 leading-7 whitespace-pre-line ${!expanded && isLong ? 'line-clamp-3' : ''}`}>
            {post.content}
          </div>
          {isLong && (
            <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-0.5 text-xs text-gray-500 font-medium mt-2 hover:text-gray-900 transition-colors">
              {expanded ? <><ChevronUp className="w-3.5 h-3.5" />접기</> : <><ChevronDown className="w-3.5 h-3.5" />더 보기</>}
            </button>
          )}

          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {post.tags.map(tag => (
                <Link key={tag} href={`/search?tag=${tag}`} className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* 액션 버튼 */}
          <div className="flex items-center gap-4 pt-4 mt-4 border-t border-gray-100">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-rose-500' : ''}`} />
              {likeCount}
            </button>
            <span className="flex items-center gap-1.5 text-sm text-gray-400">
              <MessageCircle className="w-5 h-5" />
              {comments.length}
            </span>
            {book && (
              <a
                href={`https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=${encodeURIComponent(book.title)}&SearchTarget=Book`}
                target="_blank" rel="noopener noreferrer"
                className="ml-auto flex items-center gap-1.5 text-sm text-amber-700 hover:text-amber-900 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                구매
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 댓글 섹션 */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6">
        <h3 className="font-bold text-gray-900 mb-4">댓글 {comments.length}개</h3>

        {/* 댓글 입력 */}
        <div className="flex gap-3 mb-6">
          <div className="w-8 h-8 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
            {kakaoUser?.avatarUrl
              ? <img src={kakaoUser.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
              : <span className="text-xs text-gray-400">👤</span>
            }
          </div>
          <div className="flex-1">
            <textarea
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder="감상을 나눠보세요..."
              rows={2}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:border-gray-400 placeholder:text-gray-400"
            />
            <div className="flex items-center gap-2 mt-2">
              <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
                <input type="checkbox" checked={isSpoiler} onChange={e => setIsSpoiler(e.target.checked)} className="accent-gray-900" />
                스포일러 포함
              </label>
              <button
                onClick={handleCommentSubmit}
                disabled={!commentText.trim() || submitting}
                className="ml-auto px-4 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-full hover:bg-gray-800 disabled:opacity-40 transition-colors"
              >
                {submitting ? '등록 중...' : '등록'}
              </button>
            </div>
          </div>
        </div>

        {/* 댓글 목록 */}
        {commentsLoading ? (
          <div className="text-center py-6"><div className="w-6 h-6 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto" /></div>
        ) : (
          <div className="space-y-5">
            {comments.map(comment => (
              <CommentItem key={comment.id} comment={comment} postId={id} onRefresh={fetchComments} />
            ))}
            {comments.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <p className="text-2xl mb-2">💬</p>
                <p className="text-sm">첫 번째 댓글을 남겨보세요!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
