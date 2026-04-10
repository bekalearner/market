import { z } from 'zod'
import { $rules } from '@/shared/utils'
import type { Nullable } from '@/shared/api/_common'
import type { Product, ProductDtoParams, ProductDataDto } from '../types'

export const productParams = (): ProductDtoParams => ({
  search: '',
  categoryId: null,
  inStock: null,
  sort: null,
  page: 1,
  limit: 20,
})

export const productDefaultValues = (dto: Nullable<Product>): ProductDataDto => ({
  name: dto?.name ?? '',
  categoryId: dto?.category?.id ?? '',
  price: dto?.price ?? 0,
  oldPrice: dto?.oldPrice ?? null,
  description: dto?.description ?? '',
  inStock: dto?.inStock ?? true,
  isActive: dto?.isActive ?? true,
  labels: dto?.labels ?? [],
  meta: {
    title: dto?.meta?.title ?? '',
    description: dto?.meta?.description ?? '',
  },
  images: dto?.images?.map((i) => ({ url: i.url, alt: i.alt, sortOrder: i.sortOrder, isPrimary: i.isPrimary })) ?? [],
  attributes: dto?.attributes?.map((a) => ({ attributeGroupId: a.attributeGroupId ?? null, name: a.name, value: a.value, sortOrder: a.sortOrder })) ?? [],
  variants: dto?.variants?.map((v) => ({ name: v.name, price: v.price, oldPrice: v.oldPrice, inStock: v.inStock, isDefault: v.isDefault, sortOrder: v.sortOrder })) ?? [],
})

export function productFormSchema() {
  return z.object({
    name: $rules.requiredStr(),
    categoryId: $rules.requiredId(),
    price: $rules.requiredPrice(),
    oldPrice: z.coerce.number().nullable(),
    description: $rules.str(),
    inStock: $rules.bool(),
    isActive: $rules.bool(),
    labels: z.array(z.string()),
    meta: z.object({
      title: $rules.str(),
      description: $rules.str(),
    }),
    images: z.array(z.object({ url: $rules.requiredStr(), alt: z.string().optional(), sortOrder: z.number(), isPrimary: z.boolean() })),
    attributes: z.array(z.object({ attributeGroupId: z.string().nullable().optional(), name: $rules.requiredStr(), value: z.string(), sortOrder: z.number() })),
    variants: z.array(z.object({ name: $rules.requiredStr(), price: $rules.requiredPrice(), oldPrice: z.coerce.number().nullable().optional(), inStock: z.boolean(), isDefault: z.boolean(), sortOrder: z.number() })),
  })
}
