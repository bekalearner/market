import type { DeliveryMethodDtoParams } from '../types'

export const deliveryMethodKeys = {
  key: () => ['admin-delivery-methods'] as const,
  list: (params?: DeliveryMethodDtoParams) => [...deliveryMethodKeys.key(), 'list', params] as const,
}
