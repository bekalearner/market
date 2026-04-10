import { useMutation } from '@tanstack/react-query'
import { orderService } from '../api/service'
import type { CreateOrderDto } from '../types'

export function useOrderCreate() {
  return useMutation({ mutationFn: (data: CreateOrderDto) => orderService.create(data) })
}
