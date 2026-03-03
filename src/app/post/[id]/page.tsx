'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Share2, ShoppingCart, ChevronRight } from 'lucide-react';
import { mockPosts, mockComments } from '@/lib/mock-data';
import Badge from '@/components/ui/Badge';
import StarRating from '@/components/ui/StarRating';
import AdBanner from '@/components/ui/AdBanner';
import { formatDate } from '@/lib/utils';

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const post = mockPosts.find((p) => p.id === id) ?? mockPosts[0];
  const comments = mockComments.filter((c) => c.postId === post.id);
  const [liked, setLiked] = useState(false);
  const [spoilerRevealed, setSpoilerRevealed] = useState<Record<string, boolean>>({});

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden mb-6">
            {/* Book cover + info row */}
            <div className="flex gap-6 p-6 border-b border-gray-100">
              <img
                src={post.book.coverUrl}
                alt={post.book.title}
                className="w-32 h-44 object-cover rounded-xl shadow-lg shrink-0"
              />
              <div className="flex-1 min-w-0">
                {/* Breadcrumb */}
                <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                  <Link href="/" className="hover:text-indigo-600">홈</Link>
                  <ChevronRight className="w-3 h-3" />
                  <Link href={`/book/${post.book.isbn}`} className="hover:text-indigo-600 truncate">{post.book.title}</Link>
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-0.5">{post.book.title}</h2>
                <p className="text-sm text-gray-500 mb-3">{post.book.author} · {post.book.publisher}</p>
                <StarRating rating={post.rating} size="lg" />

                <div className="flex items-center gap-3 mt-4">
                  <img src={post.author.avatarUrl} alt={post.author.nickname} className="w-9 h-9 rounded-full" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{post.author.nickname}</p>
                    <p className="text-xs text-gray-400">{formatDate(post.createdAt)} · {post.readStatus}</p>
                  </div>
                  {post.badge && <Badge type={post.badge} size="md" className="ml-auto" />}
                </div>
              </div>

              {/* Purchase button */}
              <div className="shrink-0 flex flex-col items-center gap-1">
                <a
                  href="#"
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-500 text-white text-xs font-bold rounded-xl hover:bg-amber-600 transition-colors w-28"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  구매하기
                </a>
                <p className="text-[10px] text-gray-400">제휴 링크</p>
              </div>
            </div>

            {/* Post body */}
            <div className="p-6">
              <blockquote className="text-base font-medium text-gray-800 italic border-l-4 border-indigo-400 pl-4 mb-5 leading-relaxed">
                &ldquo;{post.summary}&rdquo;
              </blockquote>

              <div className="text-sm text-gray-700 leading-7 whitespace-pre-line mb-5">
                {post.content}
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?tag=${tag}`}
                    className="text-xs px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full hover:bg-indigo-100 transition-colors"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>

              <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => setLiked(!liked)}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
                    liked ? 'text-red-500' : 'text-gray-500 hover:text-red-400'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${liked ? 'fill-red-500' : ''}`} />
                  {post.likes + (liked ? 1 : 0)}
                </button>
                <span className="flex items-center gap-1.5 text-sm text-gray-500">
                  <MessageCircle className="w-5 h-5" />
                  {comments.length}
                </span>
                <button className="ml-auto flex items-center gap-1.5 text-sm text-gray-500 hover:text-indigo-600 transition-colors">
                  <Share2 className="w-4 h-4" />
                  공유
                </button>
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h3 className="font-bold text-gray-900 mb-4">댓글 {comments.length}개</h3>

            <div className="flex gap-3 mb-6">
              <img src="https://api.dicebear.com/7.x/thumbs/svg?seed=bookmarker" alt="" className="w-8 h-8 rounded-full shrink-0" />
              <div className="flex-1">
                <textarea
                  placeholder="감상을 나눠보세요..."
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:border-indigo-300 focus:ring-1 focus:ring-indigo-200"
                  rows={2}
                />
                <div className="flex items-center gap-2 mt-2">
                  <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
                    <input type="checkbox" className="rounded" />
                    스포일러 포함
                  </label>
                  <button className="ml-auto px-4 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-full hover:bg-indigo-700 transition-colors">
                    등록
                  </button>
                </div>
              </div>
            </div>

            <ul className="space-y-5">
              {comments.map((comment) => (
                <li key={comment.id}>
                  <div className="flex gap-3">
                    <img src={comment.author.avatarUrl} alt="" className="w-8 h-8 rounded-full shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-800">{comment.author.nickname}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          comment.readStatus === '읽음' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {comment.readStatus}
                        </span>
                        <span className="text-xs text-gray-400 ml-auto">{formatDate(comment.createdAt)}</span>
                      </div>
                      {comment.isSpoiler && !spoilerRevealed[comment.id] ? (
                        <div
                          className="text-sm bg-gray-200 text-gray-200 rounded-lg px-3 py-2 cursor-pointer select-none hover:bg-gray-300 transition-colors"
                          onClick={() => setSpoilerRevealed((p) => ({ ...p, [comment.id]: true }))}
                        >
                          {comment.content}
                          <span className="text-gray-500 text-xs ml-2">(클릭해서 보기)</span>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-700 leading-relaxed">{comment.content}</p>
                      )}
                      <button className="text-xs text-gray-400 hover:text-indigo-600 mt-1 transition-colors">↩ 답글</button>
                    </div>
                  </div>

                  {comment.replies && comment.replies.length > 0 && (
                    <ul className="ml-11 mt-3 space-y-3 border-l-2 border-gray-100 pl-4">
                      {comment.replies.map((reply) => (
                        <li key={reply.id} className="flex gap-3">
                          <img src={reply.author.avatarUrl} alt="" className="w-7 h-7 rounded-full shrink-0" />
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-sm font-semibold text-gray-800">{reply.author.nickname}</span>
                              <span className="text-xs text-gray-400">{formatDate(reply.createdAt)}</span>
                            </div>
                            <p className="text-sm text-gray-700">{reply.content}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-64 shrink-0 space-y-4">
          <AdBanner width={300} height={250} label="광고 300×250" />
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-gray-700 mb-3">관련 포스팅</h3>
            <ul className="space-y-3">
              {mockPosts.filter((p) => p.book.id === post.book.id && p.id !== post.id).slice(0, 3).map((p) => (
                <li key={p.id}>
                  <Link href={`/post/${p.id}`} className="flex gap-2 group">
                    <img src={p.book.coverUrl} alt="" className="w-8 h-11 object-cover rounded" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-700 group-hover:text-indigo-600 truncate transition-colors">{p.author.nickname}</p>
                      <p className="text-[11px] text-gray-400 line-clamp-2">{p.summary}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <AdBanner width={300} height={400} label="광고 300×600" />
        </div>
      </div>
    </div>
  );
}
