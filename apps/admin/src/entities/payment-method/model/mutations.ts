import { useCrudMutation } from '@/shared/lib/crud'
import { paymentMethodService } from '../api/service'
import { paymentMethodKeys } from './keys'

export const usePaymentMethodAdd = () => useCrudMutation(paymentMethodService.add, paymentMethodKeys.key())
export const usePaymentMethodEdit = () => useCrudMutation(paymentMethodService.edit, paymentMethodKeys.key())
export const usePaymentMethodDelete = () => useCrudMutation(paymentMethodService.remove, paymentMethodKeys.key())
