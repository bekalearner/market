import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { Faq } from '@market/shared-types'
export type { Faq }

export type FaqDtoParams = {
  search: string
  isActive: Nullable<boolean>
  sort: Nullable<string>
} & PaginationParams

export type FaqDataDto = { question: string; answer: string; sortOrder: number; isActive: boolean }
