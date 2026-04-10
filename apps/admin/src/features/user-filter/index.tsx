'use client'

import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import type { FilterEmits } from '@/shared/api/_common'
import type { UserDtoParams } from '@/entities/user'
import { FormItem, BaseSelect } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'

type Props = { params: UserDtoParams } & FilterEmits<UserDtoParams>

const sortOptions = [
  { label: 'По имени А-Я', value: 'name_asc' },
  { label: 'По имени Я-А', value: 'name_desc' },
  { label: 'Новые первые', value: 'newest' },
  { label: 'Старые первые', value: 'oldest' },
]

export default function UserFilter({ params, onFilter }: Props) {
  const { control, handleSubmit, reset } = useForm({ defaultValues: params })

  useEffect(() => { reset(params) }, [params, reset])

  return (
    <form onSubmit={handleSubmit(onFilter)} className="flex flex-wrap items-end gap-3">
      <Controller name="search" control={control} render={({ field }) => (
        <FormItem label="Поиск" className="flex-1 min-w-[180px]">
          <Input {...field} placeholder="Имя или логин..." />
        </FormItem>
      )} />
      <Controller name="role" control={control} render={({ field }) => (
        <FormItem label="Роль" className="w-44">
          <BaseSelect value={field.value} options={[{label:'Админ', value:'ADMIN'}, {label:'Редактор', value:'EDITOR'}, {label:'Просмотр', value:'VIEWER'}]} onChange={field.onChange} placeholder="Все" allowClear />
        </FormItem>
      )} />
      <Controller name="isActive" control={control} render={({ field }) => (
        <FormItem label="Статус" className="lg:w-40">
          <BaseSelect value={field.value === null ? null : String(field.value)} options={[{label:'Активен', value:'true'}, {label:'Скрыт', value:'false'}]} onChange={(v) => field.onChange(v === null ? null : v === 'true')} placeholder="Все" allowClear />
        </FormItem>
      )} />
      <Controller name="sort" control={control} render={({ field }) => (
        <FormItem label="Сортировка" className="w-56">
          <BaseSelect value={field.value} options={sortOptions} onChange={field.onChange} placeholder="По умолч." allowClear />
        </FormItem>
      )} />
      <Button type="submit">Поиск</Button>
    </form>
  )
}
