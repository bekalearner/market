import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userService } from '../api/service'
import { userKeys } from './keys'

export const useUserAdd = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: userService.add, onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.key() }) })
}
export const useUserEdit = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: userService.edit, onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.key() }) })
}
export const useUserResetPassword = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: userService.resetPassword, onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.key() }) })
}
