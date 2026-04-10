import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { PromoCode, PromoCodeDataDto } from '../types'

export const promoCodeParams = (): { search: string; page: number; limit: number } => ({
  search: '',
  page: 1,
  limit: 20,
})

export const promoCodeDefaultValues = (dto: Nullable<PromoCode>): PromoCodeDataDto => ({
  code: dto?.code ?? '',
  discountType: dto?.discountType ?? 'PERCENTAGE',
  discountValue: dto?.discountValue ?? 0,
  minOrderAmount: dto?.minOrderAmount ?? null,
  maxDiscount: dto?.maxDiscount ?? null,
  usageLimit: dto?.usageLimit ?? null,
  categoryId: dto?.categoryId ?? null,
  productId: dto?.productId ?? null,
  startsAt: dto?.startsAt ?? '',
  expiresAt: dto?.expiresAt ?? '',
  isActive: dto?.isActive ?? true,
})

export function promoCodeFormSchema() {
  return z.object({
    code: $rules.requiredStr(),
    discountType: $rules.requiredStr(),
    discountValue: $rules.positiveNumber(),
    minOrderAmount: z.coerce.number().nullable(),
    maxDiscount: z.coerce.number().nullable(),
    usageLimit: z.coerce.number().nullable(),
    categoryId: $rules.id(),
    productId: $rules.id(),
    startsAt: $rules.requiredStr(),
    expiresAt: $rules.requiredStr(),
    isActive: $rules.bool(),
  })
}
