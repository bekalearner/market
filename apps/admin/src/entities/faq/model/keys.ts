import type { FaqDtoParams } from '../types'

export const faqKeys = {
  key: () => ['admin-faq'] as const,
  list: (params?: FaqDtoParams) => [...faqKeys.key(), 'list', params] as const,
}
