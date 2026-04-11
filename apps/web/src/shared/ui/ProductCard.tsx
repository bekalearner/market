'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Check } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { Badge } from './Badge';

import { Button } from './Button';
import { formatPrice, calculateDiscountPercent } from '@market/shared-utils';
import { useCartStore } from '@/features/cart/store';
import { useFavoritesStore } from '@/features/favorites/store';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    oldPrice?: number | null;
    image?: { url: string } | null;
    images?: { url: string; isPrimary: boolean }[];
    labels?: string[];
    inStock: boolean;
  };
  onAddToCart?: () => void;
  onToggleFavorite?: () => void;
  isFavorite?: boolean;
}

export function ProductCard({ product, onAddToCart, onToggleFavorite, isFavorite: isFavoriteProp }: ProductCardProps) {
  const imageUrl = product.image?.url || product.images?.find((i) => i.isPrimary)?.url || product.images?.[0]?.url || '/no-image.svg';
  const discount = product.oldPrice ? calculateDiscountPercent(product.price, product.oldPrice) : 0;

  const toggle = useFavoritesStore((s) => s.toggle);
  const isFavoriteFromStore = useFavoritesStore((s) => s.ids.includes(product.id));
  const isFavorite = isFavoriteProp ?? isFavoriteFromStore;

  const isInCart = useCartStore((s) => s.items.some((i) => i.productId === product.id));
  const addItem = useCartStore((s) => s.addItem);

  const handleToggleFavorite = () => {
    if (onToggleFavorite) onToggleFavorite();
    else toggle(product.id);
  };

  const handleAddToCart = () => {
    if (onAddToCart) onAddToCart();
    else addItem({
      productId: product.id, name: product.name, slug: product.slug,
      price: product.price, oldPrice: product.oldPrice,
      image: product.image?.url || product.images?.[0]?.url || '',
      quantity: 1, inStock: product.inStock,
    });
  };

  return (
    <div className="group relative rounded-lg border border-border bg-surface p-3 transition-shadow hover:shadow-md">
      <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1">
        {discount > 0 && <Badge variant="discount">-{discount}%</Badge>}
        {product.labels?.includes('HIT' as never) && <Badge variant="hit">Хит</Badge>}
        {product.labels?.includes('NEW' as never) && <Badge variant="new">Новинка</Badge>}
        {product.labels?.includes('SALE' as never) && !discount && <Badge variant="sale">Акция</Badge>}
      </div>
      <button
        onClick={(e) => { e.preventDefault(); handleToggleFavorite(); }}
        className={cn('absolute right-3 top-3 z-10 rounded-full p-1.5 transition-colors', isFavorite ? 'text-error' : 'text-gray-300 hover:text-error')}
      >
        <Heart className="h-5 w-5" fill={isFavorite ? 'currentColor' : 'none'} />
      </button>

      <Link href={`/product/${product.id}`}>
        <div className="relative mb-3 aspect-square overflow-hidden rounded-lg bg-gray-100">
          <Image src={imageUrl} alt={product.name} fill className="object-contain p-2" sizes="(max-width: 768px) 50vw, 25vw" />
        </div>
      </Link>

      <div className="space-y-1.5">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold">{formatPrice(product.price)}</span>
          {product.oldPrice && <span className="text-sm text-secondary line-through">{formatPrice(product.oldPrice)}</span>}
        </div>
        <Link href={`/product/${product.id}`}>
          <h3 className="text-sm leading-tight line-clamp-2 hover:text-primary transition-colors">{product.name}</h3>
        </Link>
        {isInCart ? (
          <Link href="/cart">
            <Button variant="primary" size="sm" className="w-full mt-2 gap-1.5">
              <Check className="h-4 w-4" /> В корзине
            </Button>
          </Link>
        ) : (
          <Button variant="outline" size="sm" className="w-full mt-2" onClick={handleAddToCart}>В корзину</Button>
        )}
      </div>
    </div>
  );
}
