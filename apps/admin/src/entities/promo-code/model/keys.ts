import type { PromoCodeDtoParams } from '../types'

export const promoCodeKeys = {
  key: () => ['admin-promo-codes'] as const,
  list: (params: PromoCodeDtoParams) => [...promoCodeKeys.key(), 'list', params] as const,
}
