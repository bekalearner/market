'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { DynamicIcon } from '@/shared/ui/DynamicIcon';
import type { Category } from '@/entities/category';

interface MegaMenuProps {
  categories: Category[];
  onClose: () => void;
}

export function MegaMenu({ categories, onClose }: MegaMenuProps) {
  const [activeId, setActiveId] = useState(categories[0]?.id || '');
  const activeCategory = categories.find((c) => c.id === activeId);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/20" onClick={onClose} />
      <div className="absolute left-0 right-0 z-50 border-b border-border bg-surface shadow-lg">
        <div className="container flex">
          {/* Left sidebar */}
          <div className="w-64 shrink-0 border-r border-border py-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onMouseEnter={() => setActiveId(cat.id)}
                onClick={() => { onClose(); }}
                className={cn(
                  'flex w-full items-center justify-between px-4 py-2.5 text-sm transition-colors',
                  activeId === cat.id ? 'bg-primary-light text-primary font-medium' : 'hover:bg-surface/50',
                )}
              >
                <Link href={`/catalog/${cat.slug}`} onClick={onClose} className="flex items-center gap-3 flex-1">
                  {cat.icon && <DynamicIcon name={cat.icon} className="h-4 w-4" />}
                  <span>{cat.name}</span>
                </Link>
                {cat.children?.length > 0 && <ChevronRight className="h-4 w-4 text-secondary" />}
              </button>
            ))}
          </div>

          {/* Right content */}
          <div className="flex-1 p-6">
            {activeCategory && (activeCategory.children?.length ?? 0) > 0 && (
              <div className="grid grid-cols-4 gap-6">
                {activeCategory.children.map((sub: Category) => (
                  <div key={sub.id}>
                    <Link href={`/catalog/${activeCategory.slug}/${sub.slug}`} className="font-medium text-sm hover:text-primary" onClick={onClose}>
                      {sub.name}
                    </Link>
                    {sub.children?.map((child: Category) => (
                      <Link key={child.id} href={`/catalog/${activeCategory.slug}/${sub.slug}`} className="block mt-2 text-sm text-secondary hover:text-primary" onClick={onClose}>
                        {child.name}
                      </Link>
                    ))}
                    <Link href={`/catalog/${activeCategory.slug}/${sub.slug}`} className="mt-2 block text-sm text-primary" onClick={onClose}>
                      Смотреть все →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
