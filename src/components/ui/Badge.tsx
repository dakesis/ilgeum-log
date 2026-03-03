import { BadgeType } from '@/types';
import { cn } from '@/lib/utils';

interface BadgeProps {
  type: BadgeType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const BADGE_CONFIG: Record<BadgeType, { label: string; className: string }> = {
  '1st': {
    label: '1st Reader',
    className: 'bg-amber-400 text-amber-900 border border-amber-500 shadow-amber-200',
  },
  'early': {
    label: 'Early Bird',
    className: 'bg-slate-300 text-slate-700 border border-slate-400 shadow-slate-200',
  },
  'reader': {
    label: 'Reader',
    className: 'bg-amber-700 text-amber-100 border border-amber-800',
  },
};

const SIZE_CLASS = {
  sm: 'text-[10px] px-1.5 py-0.5',
  md: 'text-xs px-2 py-0.5',
  lg: 'text-sm px-3 py-1',
};

export default function Badge({ type, size = 'md', className }: BadgeProps) {
  const config = BADGE_CONFIG[type];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-bold shadow-sm',
        config.className,
        SIZE_CLASS[size],
        className
      )}
    >
      {type === '1st' && <span>👑</span>}
      {config.label}
    </span>
  );
}
