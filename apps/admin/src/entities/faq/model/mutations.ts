import { useCrudMutation } from '@/shared/lib/crud'
import { faqService } from '../api/service'
import { faqKeys } from './keys'

export const useFaqAdd = () => useCrudMutation(faqService.add, faqKeys.key())
export const useFaqEdit = () => useCrudMutation(faqService.edit, faqKeys.key())
export const useFaqDelete = () => useCrudMutation(faqService.remove, faqKeys.key())
