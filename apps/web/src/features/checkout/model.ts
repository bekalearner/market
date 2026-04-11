import { z } from 'zod'
import { $rules } from '@/shared/utils'

export type CheckoutFormData = {
  firstName: string
  phone: string
  deliveryMethodId: string
  paymentMethodId: string
  deliveryAddress: string
  comment: string
}

export const checkoutDefaultValues = (): CheckoutFormData => ({
  firstName: '',
  phone: '',
  deliveryMethodId: '',
  paymentMethodId: '',
  deliveryAddress: '',
  comment: '',
})

export function checkoutFormSchema(requiresAddress: boolean) {
  return z.object({
    firstName: $rules.requiredStr(),
    phone: z.string().min(9, 'Введите номер телефона'),
    deliveryMethodId: $rules.requiredId(),
    paymentMethodId: $rules.requiredId(),
    deliveryAddress: requiresAddress
      ? z.string().min(1, 'Укажите адрес доставки')
      : $rules.str(),
    comment: $rules.str(),
  })
}
