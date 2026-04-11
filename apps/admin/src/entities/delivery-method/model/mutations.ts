import { useCrudMutation } from '@/shared/lib/crud'
import { deliveryMethodService } from '../api/service'
import { deliveryMethodKeys } from './keys'

export const useDeliveryMethodAdd = () => useCrudMutation(deliveryMethodService.add, deliveryMethodKeys.key())
export const useDeliveryMethodEdit = () => useCrudMutation(deliveryMethodService.edit, deliveryMethodKeys.key())
export const useDeliveryMethodDelete = () => useCrudMutation(deliveryMethodService.remove, deliveryMethodKeys.key())
