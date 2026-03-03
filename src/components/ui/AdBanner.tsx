import { cn } from '@/lib/utils';

interface AdBannerProps {
  width: number;
  height: number;
  label?: string;
  className?: string;
}

export default function AdBanner({ width, height, label, className }: AdBannerProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center bg-gray-100 border border-dashed border-gray-300 rounded text-gray-400 text-xs select-none',
        className
      )}
      style={{ width: '100%', minHeight: height, maxWidth: width }}
    >
      <div className="text-center p-2">
        <div className="font-medium">광고</div>
        <div className="opacity-60">{label ?? `${width}×${height}`}</div>
      </div>
    </div>
  );
}
