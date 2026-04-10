import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { Product, ProductListItem, ProductImage, ProductAttribute, ProductVariant, ProductLabel, SeoMeta } from '@market/shared-types'

export type { Product, ProductListItem, ProductImage, ProductAttribute, ProductVariant, SeoMeta }
export type { ProductLabel }

export type ProductDtoParams = {
  search: string
  categoryId: Nullable<string>
  inStock: Nullable<boolean>
  sort: Nullable<string>
} & PaginationParams

export type ProductDataDto = {
  name: string
  categoryId: string
  price: number
  oldPrice: Nullable<number>
  description: string
  inStock: boolean
  isActive: boolean
  labels: ProductLabel[]
  meta: { title: string; description: string }
  images: Omit<ProductImage, 'id'>[]
  attributes: Omit<ProductAttribute, 'id'>[]
  variants: Omit<ProductVariant, 'id'>[]
}
