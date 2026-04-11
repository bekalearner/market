import { useCrudMutation } from '@/shared/lib/crud'
import { bannerService } from '../api/service'
import { bannerKeys } from './keys'

export const useBannerAdd = () => useCrudMutation(bannerService.add, bannerKeys.key())
export const useBannerEdit = () => useCrudMutation(bannerService.edit, bannerKeys.key())
export const useBannerDelete = () => useCrudMutation(bannerService.remove, bannerKeys.key())
export const useBannerReorder = () => useCrudMutation(bannerService.reorder, bannerKeys.key())
