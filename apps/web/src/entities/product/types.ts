import type { PaginationParams, Nullable } from '@/shared/api/_common'
import type { Product, ProductListItem, ProductImage, ProductAttribute, ProductVariant } from '@market/shared-types'
export type { Product, ProductListItem, ProductImage, ProductAttribute, ProductVariant }

export type ProductListParams = {
  categoryId?: string
  categorySlug?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  onSale?: boolean
  labels?: string
  sort?: string
} & PaginationParams

export type HomepageData = {
  hits: ProductListItem[]
  recommended: ProductListItem[]
  newest: ProductListItem[]
}
