'use client';
import { useState } from 'react';
import { useCartStore } from '@/features/cart/store';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs';
import { formatPrice } from '@market/shared-utils';

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCartStore();
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="container py-12 text-center">
        <h1 className="text-2xl font-bold mb-4">Корзина пуста</h1>
        <p className="text-secondary mb-6">Добавьте товары из каталога</p>
        <Link href="/catalog"><Button>Перейти в каталог</Button></Link>
      </div>
    );
  }

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Корзина' }]} />
      <h1 className="text-2xl font-bold mb-6">Корзина <span className="text-secondary text-lg font-normal">{items.length} товара</span></h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div key={item.productId} className="rounded-xl border border-border bg-surface p-3 sm:p-4">
              <div className="flex gap-3">
                {/* Image */}
                <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-lg bg-gray-100 overflow-hidden">
                  {item.image && <Image src={item.image} alt={item.name} fill className="object-contain p-1" sizes="80px" />}
                </div>

                {/* Info + price */}
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.productId}`} className="text-sm font-medium hover:text-primary line-clamp-2 leading-tight">{item.name}</Link>
                  <p className={`text-[11px] mt-0.5 ${item.inStock ? 'text-success' : 'text-error'}`}>{item.inStock ? 'В наличии' : 'Нет в наличии'}</p>

                  {/* Price — visible on mobile next to name */}
                  <div className="sm:hidden mt-1">
                    <span className="font-bold text-sm">{formatPrice(item.price)}</span>
                    {item.oldPrice && <span className="text-xs text-secondary line-through ml-1.5">{formatPrice(item.oldPrice)}</span>}
                  </div>
                </div>

                {/* Price — desktop only */}
                <div className="hidden sm:block text-right shrink-0">
                  <p className="font-bold">{formatPrice(item.price)}</p>
                  {item.oldPrice && <p className="text-xs text-secondary line-through">{formatPrice(item.oldPrice)}</p>}
                </div>
              </div>

              {/* Quantity + delete */}
              <div className="flex items-center justify-between mt-2 sm:mt-0 sm:justify-end sm:gap-3 sm:pt-2">
                <div className="flex items-center border border-border rounded-lg">
                  {item.quantity === 1 ? (
                    <button
                      onClick={() => setConfirmRemoveId(item.productId)}
                      className="px-2.5 py-1.5 text-error hover:text-error/80"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="px-2.5 py-1.5 text-secondary hover:text-dark">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="px-2.5 py-1.5 text-secondary hover:text-dark">
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-sm sm:hidden">{formatPrice(item.price * item.quantity)}</span>
                  <button onClick={() => setConfirmRemoveId(item.productId)} className="text-secondary hover:text-error p-1.5">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Подтверждение удаления */}
              {confirmRemoveId === item.productId && (
                <div className="flex items-center justify-between gap-2 mt-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2">
                  <p className="text-xs text-red-600">Убрать товар из корзины?</p>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmRemoveId(null)} className="text-xs text-secondary hover:text-dark px-2 py-1">Нет</button>
                    <button onClick={() => { removeItem(item.productId); setConfirmRemoveId(null) }} className="text-xs text-white bg-red-500 hover:bg-red-600 rounded px-2 py-1">Да, убрать</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="rounded-xl border border-border bg-surface p-5 sm:p-6 h-fit lg:sticky lg:top-32">
          <h2 className="font-bold mb-4">Ваш заказ</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-secondary">Товары ({items.reduce((s, i) => s + i.quantity, 0)}):</span><span>{formatPrice(subtotal())}</span></div>
            <div className="flex justify-between"><span className="text-secondary">Доставка:</span><span className="text-secondary">рассчитывается далее</span></div>
          </div>
          <div className="border-t border-border mt-4 pt-4 flex justify-between items-center">
            <span className="font-bold text-lg">Итого:</span>
            <span className="font-bold text-lg">{formatPrice(subtotal())}</span>
          </div>
          <Link href="/checkout"><Button className="w-full mt-4" size="lg">Перейти к оформлению</Button></Link>
          <p className="text-xs text-secondary text-center mt-3">Принимаем: Наличные, Mbank, Элсом, О!Деньги</p>
        </div>
      </div>
    </div>
  );
}
