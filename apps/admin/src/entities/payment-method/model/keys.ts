import type { PaymentMethodDtoParams } from '../types'

export const paymentMethodKeys = {
  key: () => ['admin-payment-methods'] as const,
  list: (params?: PaymentMethodDtoParams) => [...paymentMethodKeys.key(), 'list', params] as const,
}
