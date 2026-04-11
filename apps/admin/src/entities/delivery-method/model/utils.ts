import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { DeliveryMethod, DeliveryMethodDataDto, DeliveryMethodDtoParams } from '../types'

export const deliveryMethodParams = (): DeliveryMethodDtoParams => ({
  search: '',
  isActive: null,
  sort: null,
  page: 1,
  limit: 20,
})

export const deliveryMethodDefaultValues = (dto: Nullable<DeliveryMethod>): DeliveryMethodDataDto => ({
  name: dto?.name ?? '',
  description: dto?.description ?? '',
  price: dto?.price ?? 0,
  freeFrom: dto?.freeFrom ?? null,
  requiresAddress: dto?.requiresAddress ?? false,
  sortOrder: dto?.sortOrder ?? 0,
  isActive: dto?.isActive ?? true,
})

export function deliveryMethodFormSchema() {
  return z.object({
    name: $rules.requiredStr(),
    description: $rules.str(),
    price: $rules.price(),
    freeFrom: z.coerce.number().nullable(),
    requiresAddress: $rules.bool(),
    sortOrder: z.coerce.number().min(0),
    isActive: $rules.bool(),
  })
}
