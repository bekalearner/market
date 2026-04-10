'use client'

import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import type { FilterEmits } from '@/shared/api/_common'
import type { ProductDtoParams } from '@/entities/product'
import { useCategoryListQuery } from '@/entities/category'
import { FormItem, BaseSelect, CategoryTreeSelect } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'

type Props = { params: ProductDtoParams } & FilterEmits<ProductDtoParams>

const sortOptions = [
  { label: 'По дате (новые)', value: 'newest' },
  { label: 'По дате (старые)', value: 'oldest' },
  { label: 'По названию А-Я', value: 'name_asc' },
  { label: 'По названию Я-А', value: 'name_desc' },
  { label: 'По цене (дешевле)', value: 'price_asc' },
  { label: 'По цене (дороже)', value: 'price_desc' },
]

const stockOptions = [
  { label: 'В наличии', value: 'true' },
  { label: 'Нет в наличии', value: 'false' },
]

export default function ProductFilter({ params, onFilter }: Props) {
  const { control, handleSubmit, reset } = useForm({ defaultValues: params })
  const { data: categories = [] } = useCategoryListQuery()

  useEffect(() => { reset(params) }, [params, reset])

  return (
    <form onSubmit={handleSubmit(onFilter)} className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-end gap-3">
      <Controller name="search" control={control} render={({ field }) => (
        <FormItem label="Поиск" className="sm:col-span-2 lg:flex-1 lg:min-w-[200px]">
          <Input {...field} placeholder="Поиск по названию..." />
        </FormItem>
      )} />
      <Controller name="categoryId" control={control} render={({ field }) => (
        <FormItem label="Категория" className="lg:w-64">
          <CategoryTreeSelect value={field.value} categories={categories} onChange={field.onChange} placeholder="Все" />
        </FormItem>
      )} />
      <Controller name="inStock" control={control} render={({ field }) => (
        <FormItem label="Наличие" className="lg:w-44">
          <BaseSelect value={field.value === null ? null : String(field.value)} options={stockOptions} onChange={(v) => field.onChange(v === null ? null : v === 'true')} placeholder="Все" allowClear />
        </FormItem>
      )} />
      <Controller name="sort" control={control} render={({ field }) => (
        <FormItem label="Сортировка" className="lg:w-48">
          <BaseSelect value={field.value} options={sortOptions} onChange={field.onChange} placeholder="По умолч." allowClear />
        </FormItem>
      )} />
      <Button type="submit" className="sm:col-span-2 lg:col-span-1 lg:w-auto">Применить</Button>
    </form>
  )
}
