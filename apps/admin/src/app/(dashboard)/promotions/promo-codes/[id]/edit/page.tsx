'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient, useQuery } from '@tanstack/react-query'
import { promoCodeKeys, promoCodeService } from '@/entities/promo-code'
import PromoCodeSave from '@/features/promo-code-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditPromoCodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()

  const { data: entity, isLoading } = useQuery({
    queryKey: [...promoCodeKeys.key(), 'one', id],
    queryFn: () => promoCodeService.getOne(id),
  })

  if (isLoading) return <div className="p-6"><Skeleton className="h-96 w-full" /></div>
  if (!entity) return <div className="p-6 text-muted-foreground">Промокод не найден</div>

  return (
    <PromoCodeSave
      entity={entity}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: promoCodeKeys.key() })
        router.push('/promotions/promo-codes')
      }}
      onCancel={() => router.push('/promotions/promo-codes')}
    />
  )
}
