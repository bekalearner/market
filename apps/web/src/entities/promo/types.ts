import type { PromoValidationResult } from '@market/shared-types'
export type { PromoValidationResult }

export type PromoValidateDto = {
  code: string
  subtotal: number
  items: { productId: string; categoryId?: string; price?: number; quantity?: number }[]
}
