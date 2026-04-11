import { useCrudMutation } from '@/shared/lib/crud'
import { userService } from '../api/service'
import { userKeys } from './keys'

export const useUserAdd = () => useCrudMutation(userService.add, userKeys.key())
export const useUserEdit = () => useCrudMutation(userService.edit, userKeys.key())
export const useUserResetPassword = () => useCrudMutation(userService.resetPassword, userKeys.key())
