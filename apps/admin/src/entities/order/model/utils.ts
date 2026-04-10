import type { OrderDtoParams } from '../types'

export const orderParams = (): OrderDtoParams => ({
  search: '',
  status: null,
  dateFrom: '',
  dateTo: '',
  sort: null,
  page: 1,
  limit: 20,
})
