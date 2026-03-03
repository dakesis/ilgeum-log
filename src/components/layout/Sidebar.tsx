import Link from 'next/link';
import { TrendingUp, Hash } from 'lucide-react';
import AdBanner from '@/components/ui/AdBanner';
import { trendingTags, trendingBooks } from '@/lib/mock-data';

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 space-y-4">
      {/* Ad - medium rectangle */}
      <AdBanner width={300} height={250} label="광고 300×250" />

      {/* Trending Tags */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-800 mb-3">
          <Hash className="w-4 h-4 text-indigo-500" />
          이번 주 인기 태그
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {trendingTags.map((tag) => (
            <Link
              key={tag}
              href={`/search?tag=${tag}`}
              className="text-xs px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full hover:bg-indigo-100 transition-colors font-medium"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </div>

      {/* Trending Books */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-gray-800 mb-3">
          <TrendingUp className="w-4 h-4 text-indigo-500" />
          지금 화제의 책
        </h3>
        <ul className="space-y-3">
          {trendingBooks.map((book, i) => (
            <li key={book.id}>
              <Link
                href={`/book/${book.isbn}`}
                className="flex items-center gap-2.5 group"
              >
                <span className="text-xs font-bold text-gray-400 w-4 shrink-0">{i + 1}</span>
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="w-8 h-11 object-cover rounded shadow-sm shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-800 group-hover:text-indigo-600 truncate transition-colors">
                    {book.title}
                  </p>
                  <p className="text-[11px] text-gray-400 truncate">{book.author}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Ad - half page */}
      <AdBanner width={300} height={400} label="광고 300×600" className="sticky top-20" />
    </aside>
  );
}
