'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { categoryApi } from '@/shared/api/queries'
import { useProductListQuery } from '@/entities/product'
import type { ProductListItem } from '@/entities/product'
import type { Category } from '@/entities/category'
import { ProductCard } from '@/shared/ui/ProductCard'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { Pagination } from '@/shared/ui/Pagination'
import { DynamicIcon } from '@/shared/ui/DynamicIcon'
import { useCartStore } from '@/features/cart/store'

const labelTitles: Record<string, string> = {
  HIT: 'Хиты продаж',
  NEW: 'Новинки',
  SALE: 'Акции',
}

export default function CatalogRootView() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const addItem = useCartStore((s) => s.addItem)

  const labels = searchParams.get('labels') || ''
  const onSale = searchParams.get('onSale') || ''
  const sort = searchParams.get('sort') || ''
  const page = Number(searchParams.get('page')) || 1

  const hasProductFilter = !!(labels || onSale || sort)

  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: categoryApi.getTree })

  const { data: products, isLoading } = useProductListQuery(
    {
      page, limit: 20,
      sort: sort || 'popular',
      ...(labels && { labels }),
      ...(onSale === 'true' && { onSale: true }),
    },
    hasProductFilter,
  )

  const setParam = (key: string, value: string) => {
    const p = new URLSearchParams(searchParams.toString())
    if (value) p.set(key, value); else p.delete(key)
    p.set('page', '1')
    router.push(`/catalog?${p.toString()}`)
  }

  const title = labels ? (labelTitles[labels] ?? 'Каталог') : onSale === 'true' ? 'Товары со скидкой' : sort === 'newest' ? 'Новинки' : 'Каталог'

  // Show product list when filters are active
  if (hasProductFilter) {
    return (
      <div className="container py-6">
        <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Каталог', href: '/catalog' }, { label: title }]} />
        <h1 className="text-2xl font-bold mb-4">{title}</h1>

        {products?.meta && <p className="text-secondary text-sm mb-4">{products.meta.total} товаров</p>}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => <div key={i} className="h-[280px] animate-pulse rounded-lg bg-gray-200" />)
            : (products?.data || []).map((p: ProductListItem) => (
                <ProductCard key={p.id} product={p} onAddToCart={() => addItem({
                  productId: p.id, name: p.name, slug: p.slug, price: p.price, oldPrice: p.oldPrice,
                  image: p.image?.url || '', quantity: 1, inStock: p.inStock,
                })} />
              ))
          }
        </div>

        {products?.data?.length === 0 && !isLoading && (
          <div className="text-center py-12 text-secondary">Товары не найдены</div>
        )}

        {products?.meta && (
          <Pagination page={products.meta.page} totalPages={products.meta.totalPages} onPageChange={(p) => setParam('page', String(p))} />
        )}
      </div>
    )
  }

  // Default: category grid
  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Каталог' }]} />
      <h1 className="text-2xl font-bold mb-6">Каталог</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {(categories || []).map((cat: Category) => (
          <Link key={cat.id} href={`/catalog/${cat.slug}`} className="rounded-xl border border-border bg-surface p-4 hover:border-primary transition-colors">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light mb-2">
              <DynamicIcon name={cat.icon} className="h-5 w-5 text-primary" fallback={<span className="text-sm font-bold text-primary">{cat.name[0]}</span>} />
            </div>
            <h2 className="font-medium">{cat.name}</h2>
            {cat.children?.length > 0 && (
              <p className="text-xs text-secondary mt-1">{cat.children.length} подкатегорий</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}
