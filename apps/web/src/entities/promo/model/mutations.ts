import { useMutation } from '@tanstack/react-query'
import { promoService } from '../api/service'
import type { PromoValidateDto } from '../types'

export function usePromoValidate() {
  return useMutation({ mutationFn: (data: PromoValidateDto) => promoService.validate(data) })
}
