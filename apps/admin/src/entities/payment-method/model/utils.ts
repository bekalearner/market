import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { PaymentMethod, PaymentMethodDataDto, PaymentMethodDtoParams } from '../types'

export const paymentMethodParams = (): PaymentMethodDtoParams => ({
  search: '',
  isActive: null,
  sort: null,
  page: 1,
  limit: 20,
})

export const paymentMethodDefaultValues = (dto: Nullable<PaymentMethod>): PaymentMethodDataDto => ({
  name: dto?.name ?? '',
  description: dto?.description ?? '',
  icon: dto?.icon ?? '',
  sortOrder: dto?.sortOrder ?? 0,
  isActive: dto?.isActive ?? true,
})

export function paymentMethodFormSchema() {
  return z.object({
    name: $rules.requiredStr(),
    description: $rules.str(),
    icon: $rules.str(),
    sortOrder: z.coerce.number().min(0),
    isActive: $rules.bool(),
  })
}
