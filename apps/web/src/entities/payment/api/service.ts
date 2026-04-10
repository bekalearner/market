import { api } from '@/shared/api/client'
import type { PaymentMethod } from '../types'

export const paymentService = {
  getList: (): Promise<PaymentMethod[]> =>
    api.get('/payment-methods').then((r) => r.data.data ?? r.data),
}
