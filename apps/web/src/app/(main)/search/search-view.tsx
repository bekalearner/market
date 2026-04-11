'use client'

import { Suspense, useRef, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Loader2, ArrowLeft } from 'lucide-react'
import { useProductSearchQuery } from '@/entities/product'
import type { ProductListItem } from '@/entities/product'
import { ProductCard } from '@/shared/ui/ProductCard'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { Pagination } from '@/shared/ui/Pagination'
import { useDebounce } from '@/shared/hooks/useDebounce'
import { productApi } from '@/shared/api/queries'
import { formatPrice } from '@market/shared-utils'

function SearchResults() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const q = searchParams.get('q') || ''
  const page = Number(searchParams.get('page')) || 1
  const inputRef = useRef<HTMLInputElement>(null)

  const [inputValue, setInputValue] = useState(q)
  const debouncedInput = useDebounce(inputValue, 300)

  // Live suggestions while typing (before submit)
  const [suggestions, setSuggestions] = useState<ProductListItem[]>([])
  const [loadingSuggestions, setLoadingSuggestions] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Submitted search results
  const { data, isLoading } = useProductSearchQuery({ q, page, limit: 20 }, !!q)

  // Autofocus on mount if no query
  useEffect(() => {
    if (!q) inputRef.current?.focus();
  }, [q])

  // Live suggestions
  useEffect(() => {
    if (debouncedInput.length >= 2 && debouncedInput !== q) {
      setLoadingSuggestions(true)
      productApi.search({ q: debouncedInput, limit: '5' }).then((r) => {
        const items = Array.isArray(r) ? r : (r.data ?? [])
        setSuggestions(items as ProductListItem[])
        setShowSuggestions(true)
      }).finally(() => setLoadingSuggestions(false))
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [debouncedInput, q])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) {
      router.push(`/search?q=${encodeURIComponent(inputValue.trim())}`)
      setShowSuggestions(false)
    }
  }

  const goToProduct = (id: string) => {
    setShowSuggestions(false)
    router.push(`/product/${id}`)
  }

  return (
    <div className="container py-6">
      {/* Search input — always visible, prominent on mobile */}
      <div className="flex items-center gap-2 mb-6">
        <button onClick={() => router.back()} className="md:hidden shrink-0 p-1 text-secondary" aria-label="Назад">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="relative flex-1">
          <form onSubmit={handleSubmit} className="flex">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onFocus={() => { if (suggestions.length > 0 && inputValue !== q) setShowSuggestions(true) }}
              placeholder="Искать товары..."
              className="w-full rounded-l-lg border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
            <button type="submit" className="rounded-r-lg bg-primary px-4 text-white hover:bg-primary-hover transition-colors">
              {loadingSuggestions ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-5 w-5" />}
            </button>
          </form>

          {/* Live suggestions dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-xl border border-border bg-surface shadow-xl overflow-hidden">
              {suggestions.map((p) => (
                <button key={p.id} type="button" onClick={() => goToProduct(p.id)} className="flex items-center gap-3 px-4 py-3 hover:bg-surface/50 transition-colors w-full text-left">
                  <div className="h-10 w-10 shrink-0 rounded-lg bg-gray-100 overflow-hidden">
                    {p.image?.url && <Image src={p.image.url} alt={p.name} width={40} height={40} className="h-full w-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{p.name}</p>
                    <span className="text-xs font-bold text-primary">{formatPrice(p.price)}</span>
                  </div>
                </button>
              ))}
              <button type="button" onClick={handleSubmit as () => void} className="block w-full border-t px-4 py-3 text-center text-sm font-medium text-primary hover:bg-surface/50 transition-colors">
                Показать все результаты
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {q ? (
        <>
          <div className="hidden md:block">
            <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: `Поиск: ${q}` }]} />
          </div>
          <h1 className="text-lg md:text-2xl font-bold mb-4">
            Результаты: &laquo;{q}&raquo;
            {data?.meta && <span className="text-secondary text-sm font-normal ml-2">({data.meta.total})</span>}
          </h1>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[280px] animate-pulse rounded-lg bg-gray-200" />)}
            </div>
          ) : data?.data?.length ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {data.data.map((p: ProductListItem) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {data.meta && data.meta.totalPages > 1 && (
                <Pagination
                  page={data.meta.page}
                  totalPages={data.meta.totalPages}
                  onPageChange={(p) => router.push(`/search?q=${encodeURIComponent(q)}&page=${p}`)}
                />
              )}
            </>
          ) : (
            <div className="text-center py-12 text-secondary">
              <p className="text-lg mb-1">Ничего не найдено</p>
              <p className="text-sm">Попробуйте изменить запрос</p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 text-secondary">
          <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg mb-1">Введите запрос</p>
          <p className="text-sm">Начните вводить название товара</p>
        </div>
      )}
    </div>
  )
}

export default function SearchView() {
  return (
    <Suspense fallback={<div className="container py-6"><div className="h-64 animate-pulse rounded-lg bg-gray-200" /></div>}>
      <SearchResults />
    </Suspense>
  )
}
