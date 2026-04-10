import { promoCodeService } from '../api/service'
import { promoCodeKeys } from './keys'

export const usePromoCodeListOptions = () => ({
  queryKeyFn: promoCodeKeys.list,
  queryFn: promoCodeService.list,
})
