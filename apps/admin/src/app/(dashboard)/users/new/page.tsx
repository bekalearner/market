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
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: userKeys.key() })
        router.push('/users')
      }}
      onCancel={() => router.push('/users')}
    />
  )
}
