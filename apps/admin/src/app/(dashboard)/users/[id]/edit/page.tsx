'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { userKeys, userService } from '@/entities/user'
import UserSave from '@/features/user-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...userKeys.key(), 'one', id],
    queryFn: () => userService.getOne(id),
  })

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Пользователь не найден</div>

  return (
    <UserSave
      entity={entity}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: userKeys.key() })
        router.push('/users')
      }}
      onCancel={() => router.push('/users')}
    />
  )
}
