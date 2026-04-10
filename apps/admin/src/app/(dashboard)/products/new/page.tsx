'use client'

import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { productKeys } from '@/entities/product'
import ProductSave from '@/features/product-save'

export default function NewProductPage() {
  const router = useRouter()
  const queryClient = useQueryClient()

  return (
    <ProductSave
      entity={null}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: productKeys.key() })
        router.push('/products')
      }}
      onCancel={() => router.push('/products')}
    />
  )
}
