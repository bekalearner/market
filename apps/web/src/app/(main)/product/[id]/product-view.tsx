'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Minus, Plus, ShoppingCart, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useProductByIdQuery, useProductListQuery } from '@/entities/product'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { Badge } from '@/shared/ui/Badge'

import { Button } from '@/shared/ui/Button'
import { ProductCard } from '@/shared/ui/ProductCard'
import { useCartStore } from '@/features/cart/store'
import { useFavoritesStore } from '@/features/favorites/store'
import { formatPrice, calculateDiscountPercent } from '@market/shared-utils'
import { cn } from '@/shared/lib/cn'

export default function ProductView() {
  const params = useParams()
  const id = params.id as string
  const { data: product, isLoading } = useProductByIdQuery(id)
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [descExpanded, setDescExpanded] = useState(false)
  const addItem = useCartStore((s) => s.addItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const cartItem = useCartStore((s) => s.items.find((i) => i.productId === product?.id))
  const isInCart = !!cartItem
  const { toggle, isFavorite } = useFavoritesStore()

  // Similar products from same category
  const { data: similarData } = useProductListQuery(
    { categoryId: product?.category?.id, limit: 31 },
    !!product?.category?.id,
  )
  const similarProducts = (similarData?.data ?? []).filter((p) => p.id !== product?.id).slice(0, 30)

  // Reset state on id change
  useEffect(() => { setSelectedImage(0); setQuantity(1); setDescExpanded(false) }, [id])

  if (isLoading) return <div className="container py-6"><div className="h-96 animate-pulse rounded-lg bg-gray-200" /></div>
  if (!product) return <div className="container py-12 text-center text-secondary">Товар не найден</div>

  const images = product.images || []
  const currentImage = images[selectedImage]?.url || '/no-image.svg'
  const discount = product.oldPrice ? calculateDiscountPercent(product.price, product.oldPrice) : 0

  const prevImage = () => setSelectedImage((i) => (i - 1 + images.length) % images.length)
  const nextImage = () => setSelectedImage((i) => (i + 1) % images.length)

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Каталог', href: '/catalog' }, { label: product.name }]} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        {/* Image slider */}
        <div>
          <div className="relative aspect-square rounded-xl bg-surface border border-border overflow-hidden mb-3">
            <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1">
              {discount > 0 && <Badge variant="discount">-{discount}%</Badge>}
              {product.labels?.includes('HIT' as never) && <Badge variant="hit">Хит</Badge>}
              {product.labels?.includes('NEW' as never) && <Badge variant="new">Новинка</Badge>}
              {product.labels?.includes('SALE' as never) && !discount && <Badge variant="sale">Акция</Badge>}
            </div>
            <Image src={currentImage} alt={product.name} fill className="object-contain p-4" sizes="(max-width: 768px) 100vw, 50vw" />
            {images.length > 1 && (
              <>
                <button onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-surface/80 p-1.5 shadow hover:bg-surface transition-colors">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-surface/80 p-1.5 shadow hover:bg-surface transition-colors">
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, i) => (
                    <button key={i} onClick={() => setSelectedImage(i)} className={cn('h-2 rounded-full transition-all', i === selectedImage ? 'w-5 bg-primary' : 'w-2 bg-gray-300')} />
                  ))}
                </div>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {images.map((img, i) => (
                <button key={img.id} onClick={() => setSelectedImage(i)}
                  className={cn('h-16 w-16 shrink-0 rounded-lg border overflow-hidden', i === selectedImage ? 'border-primary' : 'border-border')}>
                  <Image src={img.url} alt="" width={64} height={64} className="object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-2xl font-bold mb-2">{product.name}</h1>

          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
            {product.oldPrice && <span className="text-lg text-secondary line-through">{formatPrice(product.oldPrice)}</span>}
            {discount > 0 && <Badge variant="discount">-{discount}%</Badge>}
          </div>
          {product.oldPrice && <p className="text-sm text-success mb-4">Экономия: {formatPrice(product.oldPrice - product.price)}</p>}

          <p className={cn('text-sm mb-4 flex items-center gap-1', product.inStock ? 'text-success' : 'text-error')}>
            <span className={cn('h-2 w-2 rounded-full', product.inStock ? 'bg-success' : 'bg-error')} />
            {product.inStock ? 'В наличии' : 'Нет в наличии'}
          </p>

          <div className="flex items-center gap-3 mb-6">
            {isInCart ? (
              <>
                <div className="flex items-center border border-border rounded-lg">
                  <button onClick={() => updateQuantity(product.id, cartItem.quantity - 1)} className="px-3 py-2"><Minus className="h-4 w-4" /></button>
                  <span className="w-10 text-center text-sm">{cartItem.quantity}</span>
                  <button onClick={() => updateQuantity(product.id, cartItem.quantity + 1)} className="px-3 py-2"><Plus className="h-4 w-4" /></button>
                </div>
                <Link href="/cart" className="flex-1">
                  <Button size="lg" className="w-full gap-2">
                    <Check className="h-4 w-4" /> В корзине
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center border border-border rounded-lg">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2"><Minus className="h-4 w-4" /></button>
                  <span className="w-10 text-center text-sm">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2"><Plus className="h-4 w-4" /></button>
                </div>
                <Button size="lg" className="flex-1" onClick={() => addItem({
                  productId: product.id,
                  name: product.name,
                  price: product.price, oldPrice: product.oldPrice,
                  image: images[0]?.url || '', quantity, inStock: product.inStock, slug: product.slug,
                })}>
                  <ShoppingCart className="h-4 w-4 mr-2" /> Добавить в корзину
                </Button>
              </>
            )}
            <button onClick={() => toggle(product.id)} className={cn('p-3 rounded-lg border', isFavorite(product.id) ? 'border-error text-error' : 'border-border text-secondary')}>
              <Heart className="h-5 w-5" fill={isFavorite(product.id) ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Описание — рядом с товаром */}
          {product.description && (() => {
            const isLong = product.description.length > 300
            return (
              <div className="mt-6">
                <div className={cn('text-sm text-secondary relative', isLong && !descExpanded && 'max-h-24 overflow-hidden')}>
                  <p>{product.description}</p>
                  {isLong && !descExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-surface to-transparent" />
                  )}
                </div>
                {isLong && (
                  <button onClick={() => setDescExpanded(!descExpanded)} className="text-sm text-primary hover:underline mt-1">
                    {descExpanded ? 'Свернуть' : 'Подробнее'}
                  </button>
                )}
              </div>
            )
          })()}
        </div>
      </div>

      {/* Характеристики */}
      {product.attributes?.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold mb-3">Характеристики</h2>
          <table className="w-full">
            <tbody>
              {product.attributes.map((attr, i) => (
                <tr key={attr.id} className={i % 2 === 0 ? 'bg-surface/50' : ''}>
                  <td className="py-2.5 px-4 text-sm text-secondary">{attr.name}</td>
                  <td className="py-2.5 px-4 text-sm">{attr.value}{attr.unit ? ` ${attr.unit}` : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Similar products */}
      {similarProducts.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold mb-4">Похожие товары</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {similarProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
