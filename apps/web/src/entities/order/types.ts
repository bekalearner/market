import type { Nullable } from '@/shared/api/_common'
import type { Order, OrderItem, OrderStatus } from '@market/shared-types'
export type { Order, OrderItem, OrderStatus }

export type CreateOrderDto = {
  firstName: string
  phone: string
  deliveryMethodId: string
  paymentMethodId: string
  deliveryAddress: string
  comment: string
  promoCode: Nullable<string>
  items: { productId: string; variantId?: string; quantity: number }[]
}
