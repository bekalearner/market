import { createCrudService } from '@/shared/lib/crud'
import type { PaymentMethod, PaymentMethodDataDto } from '../types'

export const paymentMethodService = {
  ...createCrudService<PaymentMethod, PaymentMethodDataDto>('/admin/payment-methods'),
}
