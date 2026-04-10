'use client';
import { useQuery } from '@tanstack/react-query';
import { useFavoritesStore } from '@/features/favorites/store';
import { useCartStore } from '@/features/cart/store';
import { productApi } from '@/shared/api/queries';
import type { ProductListItem } from '@/entities/product';
import type { Product } from '@market/shared-types';
import { ProductCard } from '@/shared/ui/ProductCard';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs';
import Link from 'next/link';
import { Button } from '@/shared/ui/Button';

export default function FavoritesView() {
  const { ids, toggle, isFavorite } = useFavoritesStore();
  const addItem = useCartStore((s) => s.addItem);

  const { data: products = [] } = useQuery({
    queryKey: ['favorites-products', ids],
    queryFn: async () => {
      if (ids.length === 0) return [];
      const items = await Promise.all(
        ids.map((id) => productApi.getById(id).catch(() => null))
      );
      return items.filter(Boolean) as Product[];
    },
    enabled: ids.length > 0,
  });

  // Map Product to ProductListItem shape for ProductCard
  const listItems: ProductListItem[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    oldPrice: p.oldPrice,
    inStock: p.inStock,
    labels: p.labels,
    image: p.images?.[0],
    category: p.category,
    isActive: p.isActive,
  }));

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Избранное' }]} />
      <h1 className="text-2xl font-bold mb-6">Избранное</h1>

      {ids.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-secondary mb-4">В избранном пока ничего нет</p>
          <Link href="/catalog"><Button>Перейти в каталог</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {listItems.map((p) => (
            <ProductCard key={p.id} product={p} isFavorite={isFavorite(p.id)} onToggleFavorite={() => toggle(p.id)}
              onAddToCart={() => addItem({ productId: p.id, name: p.name, slug: p.slug, price: p.price, oldPrice: p.oldPrice, image: p.image?.url || '', quantity: 1, inStock: p.inStock })} />
          ))}
        </div>
      )}
    </div>
  );
}
