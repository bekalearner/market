'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { authService } from '@/shared/api/auth'
import { userKeys, userService } from '@/entities/user'
import UserSave from '@/features/user-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { ResetPasswordDialog } from '@/features/reset-password-dialog'

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...userKeys.key(), 'one', id],
    queryFn: () => userService.getOne(id),
  })

  const { data: me } = useQuery({ queryKey: ['me'], queryFn: authService.me })
  const isSelf = !!(me as { id?: string })?.id && (me as { id: string }).id === id

  const [resetOpen, setResetOpen] = useState(false)

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Пользователь не найден</div>

  return (
    <>
      <UserSave
        entity={entity}
        isSelf={isSelf}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: userKeys.key() })
          router.push('/users')
        }}
        onCancel={() => router.push('/users')}
        onResetPassword={isSelf ? undefined : () => setResetOpen(true)}
      />

      {!isSelf && (
        <ResetPasswordDialog
          open={resetOpen}
          userId={id}
          userName={entity.displayName}
          onClose={() => setResetOpen(false)}
        />
      )}
    </>
  )
}
