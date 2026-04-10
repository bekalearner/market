'use client';
import { cn } from '@/shared/lib/cn';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | string)[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="flex items-center justify-center gap-1 mt-8">
      <button onClick={() => onPageChange(page - 1)} disabled={page <= 1} className="px-3 py-2 text-sm text-secondary hover:text-primary disabled:opacity-50">← Назад</button>
      {pages.map((p, i) =>
        typeof p === 'number' ? (
          <button key={i} onClick={() => onPageChange(p)} className={cn('h-9 w-9 rounded-lg text-sm', p === page ? 'bg-primary text-white' : 'hover:bg-gray-100')}>
            {p}
          </button>
        ) : (
          <span key={i} className="px-1 text-secondary">...</span>
        ),
      )}
      <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} className="px-3 py-2 text-sm text-secondary hover:text-primary disabled:opacity-50">Вперёд →</button>
    </div>
  );
}
