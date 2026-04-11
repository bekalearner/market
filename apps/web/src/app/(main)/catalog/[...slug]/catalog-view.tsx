'use client'

import { useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { useProductListQuery } from '@/entities/product'
import type { ProductListItem } from '@/entities/product'
import { useCategoryBySlugQuery, useCategoryTreeQuery } from '@/entities/category'
import type { Category } from '@/entities/category'
import { api } from '@/shared/api/client'
import type { FilterGroup } from '@market/shared-types'
import { ProductCard } from '@/shared/ui/ProductCard'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { Pagination } from '@/shared/ui/Pagination'
import { Input } from '@/shared/ui/Input'
import { useCartStore } from '@/features/cart/store'
import { SlidersHorizontal, X, ChevronDown, ChevronLeft } from 'lucide-react'
import { cn } from '@/shared/lib/cn'

export default function CatalogView() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const slugs = (params.slug as string[]) || []
  const categorySlug = slugs[slugs.length - 1] || ''
  const addItem = useCartStore((s) => s.addItem)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const page = Number(searchParams.get('page')) || 1
  const sort = searchParams.get('sort') || 'popular'
  const priceFrom = searchParams.get('priceFrom') || ''
  const priceTo = searchParams.get('priceTo') || ''
  const inStock = searchParams.get('inStock') || ''
  const onSale = searchParams.get('onSale') || ''

  const { data: category } = useCategoryBySlugQuery(categorySlug, !!categorySlug)
  const { data: tree = [] } = useCategoryTreeQuery()

  const { data: filterGroups = [] } = useQuery<FilterGroup[]>({
    queryKey: ['category-filters', category?.id],
    queryFn: () => api.get(`/categories/${category!.id}/filters`).then((r) => r.data.data ?? r.data),
    enabled: !!category?.id,
  })

  const attrFilters: Record<string, string> = {}
  searchParams.forEach((val, key) => {
    if (key.startsWith('attr_')) attrFilters[key] = val
  })

  const { data: products, isLoading } = useProductListQuery({
    ...(category?.id && { categoryId: category.id }),
    page, limit: 20, sort,
    ...(priceFrom && { minPrice: Number(priceFrom) }),
    ...(priceTo && { maxPrice: Number(priceTo) }),
    ...(inStock && { inStock: inStock === 'true' }),
    ...(onSale && { onSale: onSale === 'true' }),
    ...Object.fromEntries(Object.entries(attrFilters).map(([k, v]) => [`attr[${k.replace('attr_', '')}]`, v])),
  }, !categorySlug || !!category)

  const setFilter = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams.toString())
    if (value) p.set(key, value); else p.delete(key)
    p.set('page', '1')
    router.push(`?${p.toString()}`)
  }

  const activeFiltersCount = [priceFrom, priceTo, inStock, onSale, ...Object.values(attrFilters)].filter(Boolean).length

  // Build full ancestor chain from slug path + category tree
  const ancestorChain = buildAncestorChain(tree, slugs)

  const breadcrumbs = [
    { label: 'Главная', href: '/' },
    { label: 'Каталог', href: '/catalog' },
    ...ancestorChain.map((cat, i) => {
      const isLast = i === ancestorChain.length - 1
      const pathSlugs = slugs.slice(0, slugs.indexOf(cat.slug) + 1)
      return isLast
        ? { label: cat.name }
        : { label: cat.name, href: `/catalog/${pathSlugs.join('/')}` }
    }),
    // Fallback if tree hasn't loaded yet but we have category
    ...(ancestorChain.length === 0 && category ? [{ label: category.name }] : []),
  ]

  const parentSlugPath = slugs.length > 1 ? slugs.slice(0, -1) : null
  const parentCategory = ancestorChain.length >= 2 ? ancestorChain[ancestorChain.length - 2] : null

  const sortOptions = [
    { value: 'popular', label: 'Популярные' },
    { value: 'price_asc', label: 'Дешевле' },
    { value: 'price_desc', label: 'Дороже' },
    { value: 'newest', label: 'Новинки' },
  ]

  const filtersContent = (
    <div className="space-y-1">
      {/* Price — always visible */}
      <FilterSection title="Цена" selected={[priceFrom && `от ${priceFrom}`, priceTo && `до ${priceTo}`].filter(Boolean) as string[]} defaultOpen>
        <div className="flex gap-2">
          <Input placeholder="от" value={priceFrom} onChange={(e) => setFilter('priceFrom', e.target.value)} className="text-xs" />
          <Input placeholder="до" value={priceTo} onChange={(e) => setFilter('priceTo', e.target.value)} className="text-xs" />
        </div>
      </FilterSection>

      {/* Dynamic attribute groups — collapsible */}
      {filterGroups.map((fg) => {
        const paramKey = `attr_${fg.id}`
        const selected = (searchParams.get(paramKey) || '').split(',').filter(Boolean)

        if (fg.type === 'BOOLEAN') {
          return (
            <div key={fg.id} className="py-2 border-b border-border">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={selected.includes('Да')}
                  onChange={(e) => setFilter(paramKey, e.target.checked ? 'Да' : '')}
                  className="rounded border-border text-primary focus:ring-primary" />
                {fg.name}
              </label>
            </div>
          )
        }
        if (fg.type === 'NUMBER' || fg.type === 'TEXT') return null
        if (fg.values.length === 0) return null

        return (
          <FilterSection key={fg.id} title={fg.name} selected={selected} defaultOpen={selected.length > 0}>
            <div className="space-y-1 max-h-44 overflow-y-auto overscroll-contain pr-1">
              {fg.values.map((fv) => (
                <label key={fv.value} className={cn('flex items-center gap-2 text-sm cursor-pointer py-0.5', fv.count === 0 && 'text-gray-400')}>
                  <input type="checkbox" checked={selected.includes(fv.value)} disabled={fv.count === 0}
                    onChange={(e) => {
                      const next = e.target.checked ? [...selected, fv.value] : selected.filter((v) => v !== fv.value)
                      setFilter(paramKey, next.join(','))
                    }}
                    className="rounded border-border text-primary focus:ring-primary shrink-0" />
                  <span className="truncate">{fv.value}{fg.unit ? ` ${fg.unit}` : ''}</span>
                  <span className="text-gray-400 text-xs ml-auto shrink-0">({fv.count})</span>
                </label>
              ))}
            </div>
          </FilterSection>
        )
      })}

      {/* Quick toggles */}
      <div className="py-3 border-b border-border space-y-2">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={inStock === 'true'} onChange={(e) => setFilter('inStock', e.target.checked ? 'true' : '')}
            className="rounded border-border text-primary focus:ring-primary" />
          Только в наличии
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={onSale === 'true'} onChange={(e) => setFilter('onSale', e.target.checked ? 'true' : '')}
            className="rounded border-border text-primary focus:ring-primary" />
          Только со скидкой
        </label>
      </div>

      {activeFiltersCount > 0 && (
        <button onClick={() => router.push(`/catalog/${slugs.join('/')}`)} className="w-full text-sm text-primary hover:underline py-2">
          Сбросить все фильтры
        </button>
      )}
    </div>
  )

  return (
    <div className="container py-6">
      <Breadcrumbs items={breadcrumbs} />

      <div className="flex items-baseline gap-3 mb-4">
        <h1 className="text-2xl font-bold">{category?.name || 'Каталог'}</h1>
        {products?.meta && <span className="text-secondary text-sm">{products.meta.total} товаров</span>}
      </div>

      {/* Category navigation: back to parent + subcategories */}
      <div className="flex gap-2 overflow-x-auto mb-6 scrollbar-hide">
        {parentCategory && parentSlugPath && (
          <Link
            href={`/catalog/${parentSlugPath.join('/')}`}
            className="whitespace-nowrap rounded-full border border-border px-4 py-1.5 text-sm bg-muted/50 hover:bg-muted transition-colors flex items-center gap-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            {parentCategory.name}
          </Link>
        )}
        {!parentCategory && slugs.length > 0 && (
          <Link
            href="/catalog"
            className="whitespace-nowrap rounded-full border border-border px-4 py-1.5 text-sm bg-muted/50 hover:bg-muted transition-colors flex items-center gap-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Все категории
          </Link>
        )}
        {(category?.children ?? []).map((sub: Category) => (
          <Link key={sub.id} href={`/catalog/${slugs.join('/')}/${sub.slug}`}
            className="whitespace-nowrap rounded-full border border-border px-4 py-1.5 text-sm hover:bg-primary hover:text-white hover:border-primary transition-colors">
            {sub.name}
          </Link>
        ))}
      </div>

      {/* Sort + mobile filter toggle */}
      <div className="flex items-center justify-between mb-4 gap-3">
        <div className="flex items-center gap-1 text-sm">
          <span className="text-secondary">Сортировка:</span>
          <select value={sort} onChange={(e) => setFilter('sort', e.target.value)} className="border-none bg-transparent font-medium focus:outline-none cursor-pointer">
            {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="lg:hidden flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface/50 transition-colors"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Фильтры
          {activeFiltersCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary text-[10px] text-white px-1">{activeFiltersCount}</span>
          )}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          {filtersContent}
        </aside>

        {/* Products */}
        <div className="flex-1">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[280px] sm:h-[300px] animate-pulse rounded-lg bg-gray-200" />)
            ) : (
              (products?.data || []).map((p: ProductListItem) => (
                <ProductCard key={p.id} product={p} onAddToCart={() => addItem({
                  productId: p.id, name: p.name, slug: p.slug, price: p.price, oldPrice: p.oldPrice,
                  image: p.image?.url || '', quantity: 1, inStock: p.inStock,
                })} />
              ))
            )}
          </div>

          {products?.data?.length === 0 && !isLoading && (
            <div className="text-center py-12 text-secondary">Товары не найдены</div>
          )}

          {products?.meta && (
            <Pagination page={products.meta.page} totalPages={products.meta.totalPages} onPageChange={(p) => setFilter('page', String(p))} />
          )}
        </div>
      </div>

      {/* Mobile filters drawer */}
      {mobileFiltersOpen && (
        <>
          <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileFiltersOpen(false)} />
          <div className="fixed inset-y-0 right-0 z-50 w-[85vw] max-w-sm bg-surface shadow-xl lg:hidden flex flex-col">
            <div className="flex items-center justify-between border-b px-4 py-3 shrink-0">
              <h2 className="font-semibold">Фильтры</h2>
              <button onClick={() => setMobileFiltersOpen(false)} className="rounded-lg p-1 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {filtersContent}
            </div>
            <div className="border-t p-4 shrink-0">
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-lg bg-primary py-3 text-sm font-semibold text-white active:bg-primary-hover transition-colors"
              >
                Применить фильтры{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/** Walk the category tree using the URL slug path and return the chain of ancestors */
function buildAncestorChain(tree: Category[], slugPath: string[]): Category[] {
  const chain: Category[] = []
  let current = tree

  for (const slug of slugPath) {
    const found = current.find((c) => c.slug === slug)
    if (!found) break
    chain.push(found)
    current = found.children ?? []
  }

  return chain
}

function FilterSection({ title, selected, defaultOpen = false, children }: {
  title: string
  selected?: string[]
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const hasSelected = selected && selected.length > 0

  return (
    <div className="border-b border-border">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-3 text-sm font-medium hover:text-primary transition-colors text-left gap-2"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {title}
            {hasSelected && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white px-1">{selected.length}</span>
            )}
          </div>
          {hasSelected && !open && (
            <p className="text-xs text-primary font-normal truncate mt-0.5">{selected.join(', ')}</p>
          )}
        </div>
        <ChevronDown className={cn('h-4 w-4 text-secondary transition-transform shrink-0', open && 'rotate-180')} />
      </button>
      {open && <div className="pb-3">{children}</div>}
    </div>
  )
}
