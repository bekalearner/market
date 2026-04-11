'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductCard } from '@/shared/ui/ProductCard';
import { useCartStore } from '@/features/cart/store';
import type { ProductListItem } from '@/entities/product';

interface ProductCarouselProps {
  title: string;
  link?: string;
  products: ProductListItem[];
}

export function ProductCarousel({ title, link, products }: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const addItem = useCartStore((s) => s.addItem);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = dir === 'left' ? -300 : 300;
    scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
  };

  if (!products?.length) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{title}</h2>
        {link && <Link href={link} className="text-sm text-primary hover:underline">Смотреть все →</Link>}
      </div>

      <div className="relative group">
        <button onClick={() => scroll('left')} className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-surface shadow-md p-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div ref={scrollRef} className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {products.map((product) => (
            <div key={product.id} className="w-[220px] shrink-0">
              <ProductCard
                product={product}
                onAddToCart={() => addItem({
                  productId: product.id, name: product.name, slug: product.slug,
                  price: product.price, oldPrice: product.oldPrice,
                  image: product.image?.url || '',
                  quantity: 1, inStock: product.inStock,
                })}
              />
            </div>
          ))}
        </div>

        <button onClick={() => scroll('right')} className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-surface shadow-md p-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
