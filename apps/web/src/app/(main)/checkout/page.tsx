'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCartStore } from '@/features/cart/store'
import { checkoutDefaultValues, checkoutFormSchema, type CheckoutFormData } from '@/features/checkout'
import { useDeliveryListQuery } from '@/entities/delivery'
import { usePaymentListQuery } from '@/entities/payment'
import { useOrderCreate } from '@/entities/order'
import { usePromoValidate } from '@/entities/promo'
import type { PromoValidationResult } from '@/entities/promo'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { Breadcrumbs } from '@/shared/ui/Breadcrumbs'
import { FormItem } from '@/shared/ui/form'
import { formatPrice } from '@market/shared-utils'
import { cn } from '@/shared/lib/cn'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, subtotal, clearCart } = useCartStore()
  const { data: deliveryMethods } = useDeliveryListQuery()
  const { data: paymentMethods } = usePaymentListQuery()
  const orderMutation = useOrderCreate()
  const promoMutation = usePromoValidate()

  const [promoCode, setPromoCode] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [promoResult, setPromoResult] = useState<PromoValidationResult | null>(null)

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema(false)),
    defaultValues: checkoutDefaultValues(),
  })
  const { control, handleSubmit, watch, formState: { isSubmitting } } = form

  const deliveryMethodId = watch('deliveryMethodId')
  const deliveryMethod = deliveryMethods?.find((m) => m.id === deliveryMethodId)
  const requiresAddress = deliveryMethod?.requiresAddress ?? false

  useEffect(() => {
    form.clearErrors('deliveryAddress')
  }, [deliveryMethodId])
  const deliveryCost = deliveryMethod ? (deliveryMethod.freeFrom && subtotal() >= deliveryMethod.freeFrom ? 0 : deliveryMethod.price) : 0
  const discount = promoResult?.valid ? promoResult.discount : 0
  const total = Math.max(0, subtotal() - discount + deliveryCost)

  const validatePromo = async () => {
    if (!promoCode) return
    promoMutation.mutate(
      { code: promoCode, subtotal: subtotal(), items: items.map((i) => ({ productId: i.productId, price: i.price, quantity: i.quantity })) },
      { onSuccess: (result) => setPromoResult(result) },
    )
  }

  const onSubmit = handleSubmit(async (data) => {
    if (requiresAddress && !data.deliveryAddress.trim()) {
      form.setError('deliveryAddress', { message: 'Укажите адрес доставки' })
      return
    }
    try {
      const result = await orderMutation.mutateAsync({
        ...data,
        promoCode: promoResult?.valid ? promoCode : null,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      })
      setSubmitted(true)
      clearCart()
      router.push(`/order-success?orderNumber=${result.orderNumber}&total=${result.total}&phone=${data.phone}&delivery=${deliveryMethod?.name || ''}`)
    } catch (e: unknown) {
      alert((e as { response?: { data?: { message?: string } } }).response?.data?.message || 'Ошибка оформления заказа')
    }
  })

  const isEmpty = items.length === 0 && !submitted
  useEffect(() => {
    if (isEmpty) router.push('/cart')
  }, [isEmpty, router])
  if (isEmpty) return null

  return (
    <div className="container py-6">
      <Breadcrumbs items={[{ label: 'Главная', href: '/' }, { label: 'Корзина', href: '/cart' }, { label: 'Оформление заказа' }]} />
      <h1 className="text-2xl font-bold mb-6">Оформление заказа</h1>

      <form onSubmit={onSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Contact */}
            <section className="rounded-xl border border-border bg-surface p-6">
              <h2 className="flex items-center gap-2 font-bold mb-4"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-xs">1</span> Контактные данные</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Controller name="firstName" control={control} render={({ field, fieldState }) => (
                  <FormItem fieldState={fieldState}>
                    <Input placeholder="Ваше имя" {...field} error={fieldState.error?.message} />
                  </FormItem>
                )} />
                <Controller name="phone" control={control} render={({ field, fieldState }) => (
                  <FormItem fieldState={fieldState}>
                    <Input placeholder="Номер телефона" {...field} error={fieldState.error?.message} />
                  </FormItem>
                )} />
              </div>
            </section>

            {/* Delivery */}
            <section className="rounded-xl border border-border bg-surface p-6">
              <h2 className="flex items-center gap-2 font-bold mb-4"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-xs">2</span> Способ доставки</h2>
              <Controller name="deliveryMethodId" control={control} render={({ field, fieldState }) => (
                <>
                  <div className="space-y-3">
                    {(deliveryMethods || []).map((m) => (
                      <label key={m.id} className={cn('flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors', field.value === m.id ? 'border-primary bg-primary-light' : 'border-border')}>
                        <input type="radio" name="delivery" value={m.id} checked={field.value === m.id} onChange={() => field.onChange(m.id)} className="text-primary" />
                        <div>
                          <p className="font-medium text-sm">{m.name}</p>
                          <p className="text-xs text-secondary">{m.price > 0 ? `${m.price} сом` : 'Бесплатно'}. {m.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                  {fieldState.error && <p className="text-xs text-red-500 mt-1">{fieldState.error.message}</p>}
                </>
              )} />
              {deliveryMethod?.requiresAddress && (
                <Controller name="deliveryAddress" control={control} render={({ field, fieldState }) => (
                  <div className="mt-4">
                    <Input placeholder="Адрес доставки" {...field} className={fieldState.error ? 'border-red-500' : ''} />
                    {fieldState.error && <p className="text-xs text-red-500 mt-1">{fieldState.error.message}</p>}
                  </div>
                )} />
              )}
            </section>

            {/* Payment */}
            <section className="rounded-xl border border-border bg-surface p-6">
              <h2 className="flex items-center gap-2 font-bold mb-4"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-xs">3</span> Способ оплаты</h2>
              <Controller name="paymentMethodId" control={control} render={({ field, fieldState }) => (
                <>
                  <div className="space-y-3">
                    {(paymentMethods || []).map((m) => (
                      <label key={m.id} className={cn('flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors', field.value === m.id ? 'border-primary bg-primary-light' : 'border-border')}>
                        <input type="radio" name="payment" value={m.id} checked={field.value === m.id} onChange={() => field.onChange(m.id)} className="text-primary" />
                        <div>
                          <p className="font-medium text-sm">{m.name}</p>
                          {m.description && <p className="text-xs text-secondary">{m.description}</p>}
                        </div>
                      </label>
                    ))}
                  </div>
                  {fieldState.error && <p className="text-xs text-red-500 mt-1">{fieldState.error.message}</p>}
                </>
              )} />
            </section>

            {/* Comment */}
            <section className="rounded-xl border border-border bg-surface p-6">
              <h2 className="flex items-center gap-2 font-bold mb-4"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-xs">4</span> Комментарий</h2>
              <Controller name="comment" control={control} render={({ field }) => (
                <textarea {...field} placeholder="Пожелания к заказу, удобное время доставки..." className="w-full rounded-lg border border-border p-3 text-sm outline-none focus:border-primary resize-none h-24" />
              )} />
            </section>
          </div>

          {/* Sidebar */}
          <div className="rounded-xl border border-border bg-surface p-6 h-fit sticky top-32">
            <h2 className="font-bold mb-4">Ваш заказ</h2>
            <div className="space-y-2 text-sm mb-4">
              {items.map((i) => (
                <div key={i.productId} className="flex justify-between">
                  <span className="text-secondary truncate mr-2">{i.name} x {i.quantity}</span>
                  <span className="shrink-0">{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-secondary">Товары ({items.reduce((s, i) => s + i.quantity, 0)}):</span><span>{formatPrice(subtotal())}</span></div>
              {discount > 0 && <div className="flex justify-between"><span className="text-secondary">Скидка:</span><span className="text-success">-{formatPrice(discount)}</span></div>}
              <div className="flex justify-between"><span className="text-secondary">Доставка:</span><span>{deliveryCost > 0 ? formatPrice(deliveryCost) : 'Бесплатно'}</span></div>
            </div>

            {/* Promo */}
            <div className="flex gap-2 mt-4">
              <Input placeholder="Промокод" value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} className="text-xs" />
              <Button variant="outline" size="sm" type="button" onClick={validatePromo}>Применить</Button>
            </div>
            {promoResult && <p className={cn('text-xs mt-1', promoResult.valid ? 'text-success' : 'text-error')}>{promoResult.message}</p>}

            <div className="border-t border-border mt-4 pt-4 flex justify-between items-center">
              <span className="font-bold text-lg">Итого:</span>
              <span className="font-bold text-lg">{formatPrice(total)}</span>
            </div>
            <Button className="w-full mt-4" size="lg" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Оформление...' : 'Подтвердить заказ'}
            </Button>
            <p className="text-xs text-secondary text-center mt-2">Нажимая кнопку, вы соглашаетесь с условиями оферты</p>
          </div>
        </div>
      </form>
    </div>
  )
}
