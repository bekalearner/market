'use client';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Loader2 } from 'lucide-react';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { productApi } from '@/shared/api/queries';
import type { ProductListItem } from '@/entities/product';
import { formatPrice } from '@market/shared-utils';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductListItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debouncedQuery.length >= 2) {
      setLoading(true);
      productApi.search({ q: debouncedQuery, limit: '5' }).then((r) => {
        const items = Array.isArray(r) ? r : (r.data ?? []);
        setResults(items as ProductListItem[]);
        setShowDropdown(true);
      }).finally(() => setLoading(false));
    } else {
      setResults([]);
      setShowDropdown(false);
    }
  }, [debouncedQuery]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      setShowDropdown(false);
      setQuery('');
    }
  };

  const close = () => { setShowDropdown(false); setQuery(''); };

  return (
    <>
      {/* Desktop: inline search with live dropdown */}
      <div ref={ref} className="relative flex-1 hidden md:block">
        <form onSubmit={handleSubmit} className="flex">
          <input
            type="text" value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => { if (results.length > 0) setShowDropdown(true); }}
            placeholder="Искать товары..."
            className="w-full rounded-l-lg border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
          />
          <button type="submit" className="rounded-r-lg bg-primary px-4 text-white hover:bg-primary-hover transition-colors">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
          </button>
        </form>
        {showDropdown && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border border-border bg-surface shadow-xl overflow-hidden">
            {results.length > 0 ? (
              <>
                {results.map((p) => (
                  <Link key={p.id} href={`/product/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-surface/50 transition-colors" onClick={close}>
                    <div className="h-12 w-12 shrink-0 rounded-lg bg-gray-100 overflow-hidden">
                      {p.image?.url && <Image src={p.image.url} alt={p.name} width={48} height={48} className="h-full w-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate">{p.name}</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-bold text-primary">{formatPrice(p.price)}</span>
                        {p.oldPrice && <span className="text-xs text-secondary line-through">{formatPrice(p.oldPrice)}</span>}
                      </div>
                    </div>
                  </Link>
                ))}
                <Link href={`/search?q=${encodeURIComponent(query)}`} className="block border-t px-4 py-3 text-center text-sm font-medium text-primary hover:bg-surface/50 transition-colors" onClick={close}>
                  Показать все результаты
                </Link>
              </>
            ) : !loading ? (
              <div className="px-4 py-6 text-center text-sm text-secondary">Ничего не найдено</div>
            ) : null}
          </div>
        )}
      </div>

      {/* Mobile: link to /search page */}
      <Link href="/search" className="md:hidden p-1.5 text-secondary hover:text-primary transition-colors shrink-0" aria-label="Поиск">
        <Search className="h-5 w-5" />
      </Link>
    </>
  );
}
