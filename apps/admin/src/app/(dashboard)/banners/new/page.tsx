'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { bannerKeys } from '@/entities/banner'
import BannerSave from '@/features/banner-save'

export default function NewBannerPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return (
    <BannerSave
      entity={null}
      onSuccess={(createdId) => {
        queryClient.invalidateQueries({ queryKey: bannerKeys.key() })
        router.push(createdId ? `/banners/${createdId}/edit` : '/banners')
      }}
      onCancel={() => router.push('/banners')}
    />
  )
}
