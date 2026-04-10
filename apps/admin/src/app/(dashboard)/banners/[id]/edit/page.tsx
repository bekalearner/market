'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { bannerKeys, bannerService } from '@/entities/banner'
import BannerSave from '@/features/banner-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditBannerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...bannerKeys.key(), 'one', id],
    queryFn: () => bannerService.getOne(id),
  })

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Баннер не найден</div>

  return (
    <BannerSave
      entity={entity}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: bannerKeys.key() })
        router.push('/banners')
      }}
      onCancel={() => router.push('/banners')}
    />
  )
}
