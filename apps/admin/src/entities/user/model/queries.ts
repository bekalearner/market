import { userService } from '../api/service'
import { userKeys } from './keys'

export const useUserListOptions = () => ({
  queryKeyFn: userKeys.list,
  queryFn: userService.list,
})
