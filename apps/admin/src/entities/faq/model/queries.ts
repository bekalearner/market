import { useQuery } from '@tanstack/react-query'
import { faqService } from '../api/service'
import { faqKeys } from './keys'

export const useFaqListOptions = () => ({
  queryKeyFn: faqKeys.list,
  queryFn: faqService.list,
})

export function useFaqListQuery() {
  return useQuery({
    queryKey: [...faqKeys.key(), 'all'],
    queryFn: faqService.listAll,
  })
}
