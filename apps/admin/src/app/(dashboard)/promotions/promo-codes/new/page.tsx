'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { promoCodeKeys } from '@/entities/promo-code'
import PromoCodeSave from '@/features/promo-code-save'

export default function NewPromoCodePage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return (
    <PromoCodeSave
      entity={null}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: promoCodeKeys.key() })
        router.push('/promotions/promo-codes')
      }}
      onCancel={() => router.push('/promotions/promo-codes')}
    />
  )
}
