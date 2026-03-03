import Link from 'next/link';
import { Heart, MessageCircle } from 'lucide-react';
import { Post } from '@/types';
import Badge from '@/components/ui/Badge';
import StarRating from '@/components/ui/StarRating';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const cardClass =
    post.badge === '1st'
      ? 'card-1st'
      : post.badge === 'early'
      ? 'card-early'
      : 'border border-gray-200';

  return (
    <Link href={`/post/${post.id}`} className="block group">
      <article
        className={cn(
          'bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5',
          cardClass
        )}
      >
        {/* Book cover */}
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
          <img
            src={post.book.coverUrl}
            alt={post.book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

          {/* Badge overlay - top right */}
          {post.badge && (
            <div className="absolute top-2 right-2">
              <Badge type={post.badge} size="sm" />
            </div>
          )}

          {/* Bottom info overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
            <p className="font-bold text-sm leading-tight line-clamp-2 mb-0.5">
              {post.book.title}
            </p>
            <p className="text-[11px] text-white/70">{post.book.author}</p>
          </div>
        </div>

        {/* Card body */}
        <div className="p-3">
          {/* Author & date */}
          <div className="flex items-center gap-2 mb-2">
            <img
              src={post.author.avatarUrl}
              alt={post.author.nickname}
              className="w-6 h-6 rounded-full bg-gray-100"
            />
            <span className="text-xs font-medium text-gray-700 truncate">{post.author.nickname}</span>
            <span className="text-[10px] text-gray-400 ml-auto shrink-0">{formatDate(post.createdAt)}</span>
          </div>

          {/* Star rating */}
          <StarRating rating={post.rating} size="sm" />

          {/* Summary */}
          <p className="mt-1.5 text-xs text-gray-600 line-clamp-2 leading-relaxed">
            {post.summary}
          </p>

          {/* Footer: likes & comments */}
          <div className="flex items-center gap-3 mt-2.5 pt-2 border-t border-gray-100">
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Heart className="w-3 h-3" />
              {post.likes.toLocaleString()}
            </span>
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <MessageCircle className="w-3 h-3" />
              {post.commentCount}
            </span>
            {post.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-[10px] text-indigo-400 ml-auto first-of-type:ml-auto">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </article>
    </Link>
  );
}
