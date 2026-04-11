'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { userKeys } from '@/entities/user'
import UserSave from '@/features/user-save'

export default function NewUserPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return (
    <UserSave
      entity={null}
      onSuccess={(createdId) => {
        queryClient.invalidateQueries({ queryKey: userKeys.key() })
        router.push(createdId ? `/users/${createdId}/edit` : '/users')
      }}
      onCancel={() => router.push('/users')}
    />
  )
}
