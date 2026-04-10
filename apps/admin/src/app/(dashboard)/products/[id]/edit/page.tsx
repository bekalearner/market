'use client'

import { use } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { useProductGetOneQuery, productKeys } from '@/entities/product'
import ProductSave from '@/features/product-save'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: product, isLoading } = useProductGetOneQuery(id)

  if (isLoading) return <div className="p-6 space-y-6"><Skeleton className="h-12 w-full" /><div className="grid grid-cols-3 gap-6"><Skeleton className="col-span-2 h-96" /><Skeleton className="h-96" /></div></div>
  if (!product) return <div className="p-6 text-muted-foreground">Товар не найден</div>

  return (
    <ProductSave
      entity={product}
      onSuccess={() => {
        queryClient.invalidateQueries({ queryKey: productKeys.key() })
        router.push('/products')
      }}
      onCancel={() => router.push('/products')}
    />
  )
}
