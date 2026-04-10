import { useMutation } from '@tanstack/react-query'
import { orderService } from '../api/service'

export const useOrderUpdateStatus = () => useMutation({ mutationFn: orderService.updateStatus })
export const useOrderUpdateItems = () => useMutation({ mutationFn: orderService.updateItems })
export const useOrderGetOne = () => useMutation({ mutationFn: orderService.getOne })
