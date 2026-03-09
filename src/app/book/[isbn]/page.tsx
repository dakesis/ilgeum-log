'use client';

import { use, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { PenLine, Heart, ChevronDown, ChevronUp, ShoppingBag, Share2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface BookData {
  isbn: string;
  title: string;
  author: string;
  publisher: string | null;
  published_at: string | null;
  cover_url: string | null;
  description: string | null;
  postCount: number;
  readerCount: number;
  avgRating: string | null;
}

interface KakaoUser { id: string; nickname: string; avatarUrl: string; }
function readKakaoUser(): KakaoUser | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/kakao_user=([^;]+)/);
  if (!match) return null;
  try { return JSON.parse(decodeURIComponent(match[1])); } catch { /* */ }
  try { return JSON.parse(match[1]); } catch { return null; }
}

interface DBPost {
  id: string; user_id: string; book_isbn: string;
  post_type: 'posting' | 'memo'; content: string;
  title: string | null; rating: number | null; read_status: string;
  tags: string[]; is_spoiler: boolean; is_public: boolean;
  is_first_reader: boolean; like_count: number; created_at: string;
  profiles: { nickname: string; avatar_url: string | null } | null;
}

interface DBDiscussion {
  id: string; user_id: string; isbn: string;
  parent_id: string | null; content: string;
  is_spoiler: boolean; read_status: string | null;
  like_count: number; created_at: string;
  profiles: { nickname: string; avatar_url: string | null } | null;
  replies: DBDiscussion[];
}

// ── 포스팅 카드 ──────────────────────────────────────────────────────────────
function PostingCard({ post }: { post: DBPost }) {
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const isLong = post.content.length > 120;
  const nickname = post.profiles?.nickname ?? '독자';
  const avatarUrl = post.profiles?.avatar_url || `https://api.dicebear.com/7.x/thumbs/svg?seed=${post.user_id}`;

  const handleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => newLiked ? prev + 1 : Math.max(0, prev - 1));
    try {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetType: 'post', targetId: post.id }),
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

  return (
    <article className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-center gap-2 mb-3">
        <img src={avatarUrl} alt={nickname} className="w-7 h-7 rounded-full shrink-0" />
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold text-gray-900">{nickname}</span>
          {post.is_first_reader && (
            <span className="ml-1.5 text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-bold">👑 1st</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {post.rating && (
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map((s) => (
                <span key={s} className={`text-[10px] ${(post.rating ?? 0) >= s ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
              ))}
            </div>
          )}
          <span className="text-[11px] text-gray-400">{formatDate(post.created_at)}</span>
        </div>
      </div>

      {post.title && <p className="text-sm font-bold text-gray-900 mb-1.5">{post.title}</p>}
      <p className={`text-sm text-gray-700 leading-relaxed whitespace-pre-line ${!expanded ? 'line-clamp-3' : ''}`}>
        {post.content}
      </p>
      {isLong && (
        <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-0.5 text-xs text-gray-600 font-medium mt-1 hover:text-gray-900">
          {expanded ? <><ChevronUp className="w-3 h-3" />접기</> : <><ChevronDown className="w-3 h-3" />더 보기</>}
        </button>
      )}

      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {post.tags.map((tag) => <span key={tag} className="text-[10px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">#{tag}</span>)}
        </div>
      )}

      <div className="flex items-center gap-3 mt-3 pt-2.5 border-t border-gray-50">
        <Link href={`/post/${post.id}`} className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">
          포스팅 보기
        </Link>
        <button
          onClick={handleLike}
          className={`flex items-center gap-1 text-xs font-medium transition-colors ml-auto ${liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
        >
          <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500' : ''}`} />
          {likeCount}
        </button>
      </div>
    </article>
  );
}

// ── 메모 카드 ──────────────────────────────────────────────────────────────────
function MemoCard({ post }: { post: DBPost }) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const nickname = post.profiles?.nickname ?? '독자';
  const avatarUrl = post.profiles?.avatar_url || `https://api.dicebear.com/7.x/thumbs/svg?seed=${post.user_id}`;

  const handleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => newLiked ? prev + 1 : Math.max(0, prev - 1));
    try {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetType: 'post', targetId: post.id }),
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

  return (
    <article className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
      <div className="flex items-start gap-2">
        <span className="text-sm mt-0.5 shrink-0">🔖</span>
        <p className="text-sm text-gray-800 leading-relaxed flex-1">{post.content}</p>
      </div>
      <div className="flex items-center gap-2 mt-2">
        <img src={avatarUrl} alt={nickname} className="w-5 h-5 rounded-full" />
        <span className="text-[11px] text-gray-400">{nickname} · {formatDate(post.created_at)}</span>
        <button
          onClick={handleLike}
          className={`flex items-center gap-0.5 text-[11px] ml-auto transition-colors ${liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
        >
          <Heart className={`w-3 h-3 ${liked ? 'fill-rose-500' : ''}`} />
          {likeCount}
        </button>
      </div>
    </article>
  );
}

// ── 포스팅 피드 ────────────────────────────────────────────────────────────────
function PostingFeed({ isbn }: { isbn: string }) {
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const [posts, setPosts] = useState<DBPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/posts?isbn=${isbn}`)
      .then(r => r.json())
      .then(d => setPosts(d.posts ?? []))
      .finally(() => setLoading(false));
  }, [isbn]);

  const postings = posts.filter(p => p.post_type === 'posting');
  const memos = posts.filter(p => p.post_type === 'memo');
  const sortedPostings = [...postings].sort((a, b) =>
    sort === 'latest'
      ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      : b.like_count - a.like_count
  );

  if (loading) return <div className="text-center py-12"><div className="w-6 h-6 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-gray-800">
          📝 포스팅 <span className="text-gray-400 font-normal ml-1">{postings.length}</span>
        </h2>
        <div className="flex rounded-lg overflow-hidden border border-gray-200">
          {(['latest', 'popular'] as const).map((s) => (
            <button key={s} onClick={() => setSort(s)} className={`px-3 py-1 text-xs font-medium transition-colors ${sort === s ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
              {s === 'latest' ? '최신순' : '공감순'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {sortedPostings.map((post) => <PostingCard key={post.id} post={post} />)}

        {memos.length > 0 && (
          <>
            <p className="text-xs font-bold text-gray-500 pt-1">공개 메모 {memos.length}</p>
            {memos.map((post) => <MemoCard key={post.id} post={post} />)}
          </>
        )}

        {postings.length === 0 && memos.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-3xl mb-2">✍️</p>
            <p className="text-sm">아직 포스팅이 없어요</p>
            <p className="text-xs mt-1">첫 번째 포스팅을 남겨보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── 자유 토론 ──────────────────────────────────────────────────────────────────
function DiscussionThread({ isbn }: { isbn: string }) {
  const [spoilerRevealed, setSpoilerRevealed] = useState<Record<string, boolean>>({});
  const [commentText, setCommentText] = useState('');
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [readStatus, setReadStatus] = useState('다 읽음');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});
  const [discussions, setDiscussions] = useState<DBDiscussion[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [likeStates, setLikeStates] = useState<Record<string, { liked: boolean; count: number }>>({});

  const fetchDiscussions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/discussions?isbn=${isbn}`);
      const data = await res.json();
      const disc: DBDiscussion[] = data.discussions ?? [];
      setDiscussions(disc);
      const init: Record<string, { liked: boolean; count: number }> = {};
      disc.forEach(d => { init[d.id] = { liked: false, count: d.like_count }; });
      setLikeStates(init);
    } finally {
      setLoading(false);
    }
  }, [isbn]);

  useEffect(() => { fetchDiscussions(); }, [fetchDiscussions]);

  const handleSubmit = async (parentId?: string) => {
    const text = parentId ? replyTexts[parentId] : commentText;
    if (!text?.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/discussions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isbn, content: text.trim(), parentId: parentId ?? null, isSpoiler: parentId ? false : isSpoiler, readStatus: parentId ? null : readStatus }),
      });
      if (res.status === 401) { alert('로그인 후 댓글을 남길 수 있어요'); return; }
      if (res.ok) {
        if (parentId) { setReplyTexts(prev => ({ ...prev, [parentId]: '' })); setReplyingTo(null); }
        else { setCommentText(''); }
        await fetchDiscussions();
      }
    } finally { setSubmitting(false); }
  };

  const handleDiscussionLike = async (id: string) => {
    const cur = likeStates[id] ?? { liked: false, count: 0 };
    const newLiked = !cur.liked;
    setLikeStates(prev => ({ ...prev, [id]: { liked: newLiked, count: newLiked ? cur.count + 1 : Math.max(0, cur.count - 1) } }));
    try {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetType: 'discussion', targetId: id }),
      });
      if (res.status === 401) {
        setLikeStates(prev => ({ ...prev, [id]: cur }));
        alert('로그인 후 좋아요를 누를 수 있어요');
      } else {
        const d = await res.json();
        setLikeStates(prev => ({ ...prev, [id]: { liked: d.liked, count: d.likeCount } }));
      }
    } catch { setLikeStates(prev => ({ ...prev, [id]: cur })); }
  };

  const statusColor = (s: string | null) => {
    if (s === '다 읽음' || s === '여러번 읽음') return 'bg-green-100 text-green-700';
    if (s === '읽는 중') return 'bg-blue-100 text-blue-700';
    return 'bg-gray-100 text-gray-500';
  };

  return (
    <div>
      <h2 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-4">
        💬 자유 토론
        <span className="text-gray-400 font-normal">{discussions.length}개</span>
        <span className="ml-auto text-[10px] font-normal text-gray-400">누구나 참여 가능</span>
      </h2>

      <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4">
        <div className="flex gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500 shrink-0 mt-0.5">👤</div>
          <div className="flex-1">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="이 책에 대해 자유롭게 이야기해보세요..."
              rows={2}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:outline-none focus:border-gray-400 resize-none placeholder:text-gray-400"
            />
            <div className="flex items-center gap-2 mt-2">
              <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
                <input type="checkbox" checked={isSpoiler} onChange={(e) => setIsSpoiler(e.target.checked)} className="accent-gray-900" />
                스포일러
              </label>
              <select value={readStatus} onChange={(e) => setReadStatus(e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-gray-500 focus:outline-none focus:border-gray-400">
                <option>다 읽음</option>
                <option>읽는 중</option>
                <option>여러번 읽음</option>
              </select>
              <button
                onClick={() => handleSubmit()}
                disabled={!commentText.trim() || submitting}
                className="ml-auto px-4 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-full hover:bg-gray-800 disabled:opacity-40 transition-colors"
              >
                {submitting ? '등록 중...' : '등록'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8"><div className="w-6 h-6 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto" /></div>
      ) : (
        <div className="space-y-3">
          {discussions.map((comment) => {
            const nickname = comment.profiles?.nickname ?? '독자';
            const avatarUrl = comment.profiles?.avatar_url || `https://api.dicebear.com/7.x/thumbs/svg?seed=${comment.user_id}`;
            const ls = likeStates[comment.id] ?? { liked: false, count: comment.like_count };
            return (
              <div key={comment.id} className="bg-white border border-gray-100 rounded-2xl p-4">
                <div className="flex gap-2.5">
                  <img src={avatarUrl} alt="" className="w-7 h-7 rounded-full shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-sm font-semibold text-gray-800">{nickname}</span>
                      {comment.read_status && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor(comment.read_status)}`}>
                          {comment.read_status}
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400 ml-auto">{formatDate(comment.created_at)}</span>
                    </div>

                    {comment.is_spoiler && !spoilerRevealed[comment.id] ? (
                      <div
                        className="text-sm bg-gray-200 text-transparent rounded-xl px-3 py-2 cursor-pointer select-none hover:opacity-80 transition relative overflow-hidden"
                        onClick={() => setSpoilerRevealed(p => ({ ...p, [comment.id]: true }))}
                      >
                        <span className="opacity-0">{comment.content}</span>
                        <span className="absolute inset-0 flex items-center justify-center text-gray-600 text-xs font-medium">🚨 스포일러 — 탭해서 보기</span>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-700 leading-relaxed">{comment.content}</p>
                    )}

                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={() => handleDiscussionLike(comment.id)}
                        className={`flex items-center gap-0.5 text-xs transition-colors ${ls.liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'}`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${ls.liked ? 'fill-rose-500' : ''}`} />
                        {ls.count}
                      </button>
                      <button
                        onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                        className="text-xs text-gray-400 hover:text-gray-900 transition-colors"
                      >
                        ↩ 답글
                      </button>
                    </div>

                    {replyingTo === comment.id && (
                      <div className="mt-2 flex gap-2">
                        <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] shrink-0 mt-0.5">👤</div>
                        <div className="flex-1 flex gap-2">
                          <input
                            type="text"
                            placeholder="답글을 입력하세요..."
                            value={replyTexts[comment.id] ?? ''}
                            onChange={(e) => setReplyTexts(prev => ({ ...prev, [comment.id]: e.target.value }))}
                            className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-gray-400"
                            autoFocus
                            onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(comment.id); }}
                          />
                          <button
                            onClick={() => handleSubmit(comment.id)}
                            disabled={submitting}
                            className="px-3 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-800 transition-colors"
                          >
                            등록
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {comment.replies && comment.replies.length > 0 && (
                  <div className="ml-9 mt-3 space-y-3 border-l-2 border-gray-100 pl-3">
                    {comment.replies.map((reply) => {
                      const rNickname = reply.profiles?.nickname ?? '독자';
                      const rAvatar = reply.profiles?.avatar_url || `https://api.dicebear.com/7.x/thumbs/svg?seed=${reply.user_id}`;
                      return (
                        <div key={reply.id} className="flex gap-2">
                          <img src={rAvatar} alt="" className="w-6 h-6 rounded-full shrink-0 mt-0.5" />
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
            );
          })}

          {discussions.length === 0 && (
            <div className="text-center py-12 text-gray-400 bg-white border border-gray-100 rounded-2xl">
              <p className="text-3xl mb-2">💬</p>
              <p className="text-sm">첫 번째 댓글을 남겨보세요!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Book Page ──────────────────────────────────────────────────────────────────
export default function BookPage({ params }: { params: Promise<{ isbn: string }> }) {
  const { isbn } = use(params);
  const [book, setBook] = useState<BookData | null>(null);
  const [bookLoading, setBookLoading] = useState(true);
  const [myReadStatus, setMyReadStatus] = useState<string | null>(null);
  const [shelfSaving, setShelfSaving] = useState(false);
  const [kakaoUser, setKakaoUser] = useState<KakaoUser | null>(null);

  useEffect(() => { setKakaoUser(readKakaoUser()); }, []);

  useEffect(() => {
    fetch(`/api/book/${isbn}`)
      .then(r => r.json())
      .then(d => { if (d.book) setBook(d.book); })
      .finally(() => setBookLoading(false));
  }, [isbn]);

  useEffect(() => {
    if (!kakaoUser) return;
    fetch(`/api/shelf?isbn=${isbn}`, { credentials: 'include' })
      .then(r => r.json())
      .then(d => { if (d.shelfItem) setMyReadStatus(d.shelfItem.read_status); })
      .catch(() => {});
  }, [isbn, kakaoUser]);

  const handleReadStatusChange = async (status: string) => {
    if (!kakaoUser) { alert('로그인 후 독서 상태를 설정할 수 있어요'); return; }
    if (!book) return;
    const newStatus = myReadStatus === status ? null : status;
    setMyReadStatus(newStatus);
    setShelfSaving(true);
    try {
      await fetch('/api/shelf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          book: { isbn: book.isbn, title: book.title, author: book.author, publisher: book.publisher, publishedAt: book.published_at, coverUrl: book.cover_url },
          readStatus: newStatus ?? '읽는 중',
        }),
      });
    } finally { setShelfSaving(false); }
  };

  const handleKakaoShare = () => {
    if (!book || typeof window === 'undefined' || !window.Kakao?.isInitialized()) return;
    window.Kakao.Share.sendDefault({
      objectType: 'feed',
      content: {
        title: `"${book.title}"의 광장`,
        description: `${book.author}${book.publisher ? ' · ' + book.publisher : ''} | 읽음-로그에서 함께 이야기해요`,
        imageUrl: book.cover_url ?? '',
        link: {
          mobileWebUrl: `https://ilgeum-log.vercel.app/book/${book.isbn}`,
          webUrl: `https://ilgeum-log.vercel.app/book/${book.isbn}`,
        },
      },
      buttons: [{ title: '책 광장 보기', link: { mobileWebUrl: `https://ilgeum-log.vercel.app/book/${book.isbn}`, webUrl: `https://ilgeum-log.vercel.app/book/${book.isbn}` } }],
    });
  };

  if (bookLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 pt-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-24" />
          <div className="h-8 bg-gray-200 rounded w-64" />
          <div className="h-48 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-7xl mx-auto px-6 pt-12 text-center">
        <p className="text-4xl mb-3">📚</p>
        <p className="text-gray-500">책 정보를 찾을 수 없어요</p>
        <Link href="/" className="mt-4 inline-block text-sm text-gray-700 underline">홈으로</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="pt-5 pb-1">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">책의 광장</p>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">&ldquo;{book.title}&rdquo;의 광장</h1>
      </div>

      {/* 책 헤더 */}
      <div className="bg-white border border-gray-100 rounded-2xl px-4 sm:px-8 py-6 my-6 shadow-sm">
        <div className="flex gap-4 sm:gap-6 items-start">
          {book.cover_url
            ? <img src={book.cover_url} alt={book.title} className="w-20 sm:w-28 h-28 sm:h-40 object-cover rounded-xl shadow-lg shrink-0" />
            : <div className="w-20 sm:w-28 h-28 sm:h-40 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 text-3xl shrink-0">📚</div>
          }
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-2xl font-bold text-gray-900 leading-tight mb-1 font-serif-kr">{book.title}</h2>
            <p className="text-sm text-gray-400 mb-3">
              {book.author}
              {book.publisher ? ` · ${book.publisher}` : ''}
              {book.published_at ? ` · ${book.published_at.slice(0, 4)}` : ''}
            </p>

            <div className="flex items-center gap-3 sm:gap-4 text-sm text-gray-500 mb-4 flex-wrap">
              {book.avgRating && <span className="text-amber-500 font-bold text-base">★ {book.avgRating}</span>}
              {book.avgRating && <span className="text-gray-300">|</span>}
              <span>다 읽음 {book.readerCount}명</span>
              <span>포스팅 {book.postCount}</span>
            </div>

            {/* 독서 상태 */}
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <span className="text-xs text-gray-400 shrink-0">내 독서 상태</span>
              {(['읽는 중', '다 읽음', '여러번 읽음'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => handleReadStatusChange(status)}
                  disabled={shelfSaving}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                    myReadStatus === status
                      ? 'bg-gray-900 border-gray-900 text-white'
                      : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href={`/write?isbn=${book.isbn}&title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}&cover=${encodeURIComponent(book.cover_url ?? '')}`}
                className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-gray-800 transition-colors"
              >
                <PenLine className="w-4 h-4" />
                포스팅 남기기
              </Link>
              <a
                href={`https://www.aladin.co.kr/search/wsearchresult.aspx?SearchWord=${encodeURIComponent(book.title)}&SearchTarget=Book`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2.5 border border-amber-300 bg-amber-50 text-amber-800 rounded-xl text-sm font-medium hover:bg-amber-100 transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                구매하기
              </a>
              <button
                onClick={handleKakaoShare}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-[#FEE500] text-[#191919] rounded-xl text-sm font-medium hover:bg-[#F5DC00] transition-all"
              >
                <Share2 className="w-4 h-4" />
                카카오 공유
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2단 레이아웃 */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 pb-4">
        <div className="md:col-span-3">
          <DiscussionThread isbn={isbn} />
        </div>
        <div className="md:col-span-2">
          <PostingFeed isbn={isbn} />
        </div>
      </div>

      <div className="pb-10" />
    </div>
  );
}
