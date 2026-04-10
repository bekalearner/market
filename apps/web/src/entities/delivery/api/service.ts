import { api } from '@/shared/api/client'
import type { DeliveryMethod } from '../types'

export const deliveryService = {
  getList: (): Promise<DeliveryMethod[]> =>
    api.get('/delivery-methods').then((r) => r.data.data ?? r.data),
}
