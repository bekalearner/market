import { createCrudService } from '@/shared/lib/crud'
import type { PromoCode, PromoCodeDataDto } from '../types'

export const promoCodeService = {
  ...createCrudService<PromoCode, PromoCodeDataDto>('/admin/promo-codes'),
}
