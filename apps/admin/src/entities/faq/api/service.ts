import { createCrudService } from '@/shared/lib/crud'
import type { Faq, FaqDataDto } from '../types'

export const faqService = {
  ...createCrudService<Faq, FaqDataDto>('/admin/faq'),
}
