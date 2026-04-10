import { api } from '@/shared/api/client'
import type { PromoValidationResult, PromoValidateDto } from '../types'

export const promoService = {
  validate: (data: PromoValidateDto): Promise<PromoValidationResult> =>
    api.post('/promo/validate', data).then((r) => r.data.data ?? r.data),
}
