import { createCrudService } from '@/shared/lib/crud'
import type { DeliveryMethod, DeliveryMethodDataDto } from '../types'

export const deliveryMethodService = {
  ...createCrudService<DeliveryMethod, DeliveryMethodDataDto>('/admin/delivery-methods'),
}
