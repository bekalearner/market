'use client'

import { lazy, Suspense, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, KeyRound } from 'lucide-react'
import type { User } from '@/entities/user'
import { userParams, useUserListOptions, userColumns, UserMobileCard } from '@/entities/user'
import { useRole } from '@/shared/lib/use-role'
import { DataTable, RowActions } from '@/shared/ui/data'
import { Page, ListLoader, FilterWrapper, type ListLoaderExpose } from '@/widgets'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/shared/ui/shadcn/button'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { ResetPasswordDialog } from '@/features/reset-password-dialog'
import Link from 'next/link'

const UserFilter = lazy(() => import('@/features/user-filter'))

export default function UsersPage() {
  const router = useRouter()
  const ref = useRef<ListLoaderExpose>(null)
  const listOptions = useUserListOptions()
  const { userId: myId } = useRole()

  const [resetTarget, setResetTarget] = useState<{ id: string; name: string } | null>(null)

  const actionColumn: ColumnDef<User, unknown> = {
    id: 'actions',
    header: '',
    cell: ({ row }) => {
      const isSelf = row.original.id === myId
      return (
        <RowActions
          onEdit={() => router.push(`/users/${row.original.id}/edit`)}
          extra={isSelf ? undefined : [
            {
              label: 'Сбросить пароль',
              icon: <KeyRound className="h-3.5 w-3.5" />,
              onClick: () => setResetTarget({ id: row.original.id, name: row.original.displayName }),
            },
          ]}
        />
      )
    },
  }

  return (
    <Page
      title="Пользователи"
      actions={<Button asChild><Link href="/users/new"><Plus className="h-4 w-4" /> Добавить</Link></Button>}
    >
      <ListLoader ref={ref} params={userParams()} options={listOptions}>
        {({ params, data, isLoading, handleFilter }) => (
          <>
            <FilterWrapper>
              <Suspense fallback={null}>
                <UserFilter params={params} onFilter={handleFilter} />
              </Suspense>
            </FilterWrapper>
            {isLoading ? (
              <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-[72px] md:h-12 w-full rounded-xl" />)}</div>
            ) : (
              <DataTable
                data={data?.data ?? []}
                columns={[...userColumns(), actionColumn]}
                renderCard={(item) => (
                  <UserMobileCard
                    item={item as User}
                    onEdit={() => router.push(`/users/${(item as User).id}/edit`)}
                  />
                )}
                onRowClick={(row: { id: string }) => router.push(`/users/${row.id}/edit`)}
              />
            )}
          </>
        )}
      </ListLoader>

      {resetTarget && (
        <ResetPasswordDialog
          open
          userId={resetTarget.id}
          userName={resetTarget.name}
          onClose={() => setResetTarget(null)}
        />
      )}
    </Page>
  )
}
