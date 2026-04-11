import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { User, UserDtoParams, UserDataDto } from '../types'

export const userParams = (): UserDtoParams => ({
  search: '',
  role: null,
  isActive: null,
  sort: null,
  page: 1,
  limit: 20,
})

export const userDefaultValues = (dto: Nullable<User>) => ({
  username: dto?.username ?? '',
  displayName: dto?.displayName ?? '',
  password: '',
  confirmPassword: '',
  role: dto?.role ?? 'SELLER',
  isActive: dto?.isActive ?? true,
})

export function userFormSchema(isEdit: boolean) {
  return z.object({
    username: $rules.requiredStr(),
    displayName: $rules.requiredStr(),
    password: isEdit ? $rules.str() : z.string().min(6, 'Минимум 6 символов'),
    confirmPassword: z.string(),
    role: $rules.requiredStr(),
    isActive: $rules.bool(),
  }).refine((data) => {
    if (!data.password) return true
    return data.password === data.confirmPassword
  }, {
    message: 'Пароли не совпадают',
    path: ['confirmPassword'],
  })
}
