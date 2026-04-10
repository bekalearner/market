import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { Faq, FaqDataDto, FaqDtoParams } from '../types'

export const faqParams = (): FaqDtoParams => ({
  search: '',
  isActive: null,
  sort: null,
  page: 1,
  limit: 20,
})

export const faqDefaultValues = (dto: Nullable<Faq>): FaqDataDto => ({
  question: dto?.question ?? '',
  answer: dto?.answer ?? '',
  sortOrder: dto?.sortOrder ?? 0,
  isActive: dto?.isActive ?? true,
})

export function faqFormSchema() {
  return z.object({
    question: $rules.requiredStr(),
    answer: $rules.requiredStr(),
    sortOrder: z.coerce.number().min(0),
    isActive: $rules.bool(),
  })
}
