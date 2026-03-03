'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onChange?: (rating: number) => void;
  className?: string;
}

const SIZE_CLASS = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
};

export default function StarRating({ rating, interactive = false, size = 'md', onChange, className }: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? rating;

  const stars = Array.from({ length: 5 }, (_, i) => {
    const value = i + 1;
    const filled = display >= value;
    const half = !filled && display >= value - 0.5;
    return { value, filled, half };
  });

  return (
    <span className={cn('inline-flex items-center gap-0.5', SIZE_CLASS[size], className)}>
      {stars.map(({ value, filled, half }) => (
        <span
          key={value}
          className={cn(
            'transition-colors',
            filled ? 'text-amber-400' : half ? 'text-amber-300' : 'text-gray-300',
            interactive && 'cursor-pointer hover:scale-110'
          )}
          onMouseEnter={interactive ? () => setHover(value) : undefined}
          onMouseLeave={interactive ? () => setHover(null) : undefined}
          onClick={interactive && onChange ? () => onChange(value) : undefined}
        >
          {filled ? '★' : half ? '★' : '☆'}
        </span>
      ))}
      <span className="ml-1 text-gray-500 text-sm font-medium">{rating.toFixed(1)}</span>
    </span>
  );
}
