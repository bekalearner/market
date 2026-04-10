import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { PromoCode, DiscountType } from '@market/shared-types'
export type { PromoCode }
export type { DiscountType }

export type PromoCodeDtoParams = {
  search: string
} & PaginationParams

export type PromoCodeDataDto = {
  code: string
  discountType: string
  discountValue: number
  minOrderAmount: Nullable<number>
  maxDiscount: Nullable<number>
  usageLimit: Nullable<number>
  categoryId: Nullable<string>
  productId: Nullable<string>
  startsAt: string
  expiresAt: string
  isActive: boolean
}
