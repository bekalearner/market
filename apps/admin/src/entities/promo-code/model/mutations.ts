import { useCrudMutation } from '@/shared/lib/crud'
import { promoCodeService } from '../api/service'
import { promoCodeKeys } from './keys'

export const usePromoCodeAdd = () => useCrudMutation(promoCodeService.add, promoCodeKeys.key())
export const usePromoCodeEdit = () => useCrudMutation(promoCodeService.edit, promoCodeKeys.key())
export const usePromoCodeDelete = () => useCrudMutation(promoCodeService.remove, promoCodeKeys.key())
