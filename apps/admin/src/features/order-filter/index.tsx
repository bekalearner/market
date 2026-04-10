'use client'

import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import type { FilterEmits } from '@/shared/api/_common'
import type { OrderDtoParams } from '@/entities/order'
import { FormItem, BaseSelect, DatePicker } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'

type Props = { params: OrderDtoParams } & FilterEmits<OrderDtoParams>

const statusOptions = [
  { label: 'Новый', value: 'NEW' },
  { label: 'В обработке', value: 'PROCESSING' },
  { label: 'Завершён', value: 'COMPLETED' },
  { label: 'Отменён', value: 'CANCELLED' },
]

const sortOptions = [
  { label: 'Новые первые', value: 'newest' },
  { label: 'Старые первые', value: 'oldest' },
  { label: 'По сумме (макс)', value: 'total_desc' },
  { label: 'По сумме (мин)', value: 'total_asc' },
]

export default function OrderFilter({ params, onFilter }: Props) {
  const { control, handleSubmit, reset } = useForm({ defaultValues: params })

  useEffect(() => { reset(params) }, [params, reset])

  return (
    <form onSubmit={handleSubmit(onFilter)} className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-end gap-3">
      <Controller name="search" control={control} render={({ field }) => (
        <FormItem label="Поиск" className="sm:col-span-2 lg:flex-1 lg:min-w-[180px]">
          <Input {...field} placeholder="Номер или телефон..." />
        </FormItem>
      )} />
      <Controller name="status" control={control} render={({ field }) => (
        <FormItem label="Статус" className="lg:w-44">
          <BaseSelect value={field.value} options={statusOptions} onChange={field.onChange} placeholder="Все" allowClear />
        </FormItem>
      )} />
      <Controller name="dateFrom" control={control} render={({ field }) => (
        <FormItem label="От" className="lg:w-40">
          <DatePicker value={field.value} onChange={field.onChange} />
        </FormItem>
      )} />
      <Controller name="dateTo" control={control} render={({ field }) => (
        <FormItem label="До" className="lg:w-40">
          <DatePicker value={field.value} onChange={field.onChange} />
        </FormItem>
      )} />
      <Controller name="sort" control={control} render={({ field }) => (
        <FormItem label="Сортировка" className="lg:w-44">
          <BaseSelect value={field.value} options={sortOptions} onChange={field.onChange} placeholder="По умолч." allowClear />
        </FormItem>
      )} />
      <Button type="submit" className="sm:col-span-2 lg:col-span-1 lg:w-auto">Применить</Button>
    </form>
  )
}
