import { cn } from '@/shared/lib/cn';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'discount' | 'new' | 'hit' | 'sale';
  className?: string;
}

export function Badge({ children, variant = 'discount', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold',
        {
          'bg-red-500 text-white': variant === 'discount',
          'bg-sky-500 text-white': variant === 'new',
          'bg-amber-500 text-white': variant === 'hit',
          'bg-emerald-500 text-white': variant === 'sale',
        },
        className,
      )}
    >
      {children}
    </span>
  );
}
