'use client'

import Link from 'next/link'
import { useHomepageQuery } from '@/entities/product'
import type { ProductListItem } from '@/entities/product'
import { useBannerListQuery } from '@/entities/banner'
import { useCategoryTreeQuery } from '@/entities/category'
import type { Category } from '@/entities/category'
import { HeroSlider } from '@/widgets/hero-slider/HeroSlider'
import { ProductCarousel } from '@/widgets/product-carousel/ProductCarousel'
import { PromoBanners } from '@/widgets/promo-banners/PromoBanners'
import { Advantages } from '@/widgets/advantages/Advantages'
import { ProductCard } from '@/shared/ui/ProductCard'
import { useCartStore } from '@/features/cart/store'
import { Skeleton } from '@/shared/ui/Skeleton'
import { DynamicIcon } from '@/shared/ui/DynamicIcon'

export default function HomepageView() {
  const { data: homepage, isLoading } = useHomepageQuery()
  const { data: heroBanners } = useBannerListQuery('HERO')
  const { data: promoBanners } = useBannerListQuery('PROMO')
  const { data: categories } = useCategoryTreeQuery()
  const addItem = useCartStore((s) => s.addItem)

  return (
    <div className="container space-y-8 py-6">
      <HeroSlider banners={heroBanners || []} />

      {categories && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Категории</h2>
            {categories.length > 12 && (
              <Link href="/catalog" className="text-sm text-primary hover:underline">Смотреть все →</Link>
            )}
          </div>
          <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {categories.slice(0, 12).map((cat: Category) => (
              <Link key={cat.id} href={`/catalog/${cat.slug}`} className="flex flex-col items-center gap-1.5 w-16 sm:w-[72px] lg:w-20 shrink-0">
                <div className="flex h-12 w-12 sm:h-14 sm:w-14 lg:h-16 lg:w-16 items-center justify-center rounded-full bg-primary-light">
                  <DynamicIcon name={cat.icon} className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-primary" fallback={<span className="text-base lg:text-xl font-bold text-primary">{cat.name[0]}</span>} />
                </div>
                <span className="text-[10px] sm:text-xs text-center leading-tight line-clamp-2 w-full">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {isLoading ? (
        <div className="grid grid-cols-5 gap-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[300px]" />)}</div>
      ) : (
        <ProductCarousel title="Хиты продаж" link="/catalog?labels=HIT" products={homepage?.hits || []} />
      )}

      <PromoBanners banners={promoBanners || []} />

      {homepage?.recommended && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Рекомендуем</h2>
            <Link href="/catalog?onSale=true" className="text-sm text-primary hover:underline">Смотреть все →</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {homepage.recommended.map((p: ProductListItem) => (
              <ProductCard key={p.id} product={p} onAddToCart={() => addItem({
                productId: p.id, name: p.name, slug: p.slug, price: p.price, oldPrice: p.oldPrice,
                image: p.image?.url || '', quantity: 1, inStock: p.inStock,
              })} />
            ))}
          </div>
        </section>
      )}

      <ProductCarousel title="Новинки" link="/catalog?sort=newest" products={homepage?.newest || []} />

      <Advantages />
    </div>
  )
}
