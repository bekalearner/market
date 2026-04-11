'use client'

import { useEffect, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import type { Nullable } from '@/shared/api/_common'
import type { Banner, BannerDataDto } from '@/entities/banner'
import { bannerDefaultValues, bannerFormSchema, useBannerAdd, useBannerEdit } from '@/entities/banner'
import { FormItem, BaseSelect, DatePicker, ImageUpload } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Separator } from '@/shared/ui/shadcn/separator'
import { Save } from 'lucide-react'

type Props = { entity: Nullable<Banner>; onSuccess: (createdId?: string) => void; onCancel: () => void }

export default function BannerSave({ entity, onSuccess, onCancel }: Props) {
  const form = useForm({ resolver: zodResolver(bannerFormSchema()), defaultValues: bannerDefaultValues(entity) })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus } = form
  const addMutation = useBannerAdd()
  const editMutation = useBannerEdit()

  useEffect(() => { setFocus('title') }, [setFocus])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data }); toast.success('Баннер обновлён')
        if (closeRef.current) onSuccess()
      } else {
        const created = await addMutation.mutateAsync(data as BannerDataDto); toast.success('Баннер создан')
        onSuccess(closeRef.current ? undefined : (created as { id: string })?.id)
      }
    } catch { toast.error('Ошибка при сохранении') }
  })

  return (
    <form onSubmit={onSubmit}>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>Назад</Button>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <span className="text-sm text-muted-foreground truncate hidden sm:block">{entity ? 'Редактирование баннера' : 'Новый баннер'}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Controller name="isActive" control={control} render={({ field }) => (
              <div className="flex items-center gap-2 mr-1"><Switch checked={field.value} onCheckedChange={field.onChange} /><Label className="text-sm hidden sm:inline">{field.value ? 'Активен' : 'Черновик'}</Label></div>
            )} />
            <Button type="submit" variant="outline" size="sm" disabled={isSubmitting} onClick={() => { closeRef.current = false }} className="hidden sm:inline-flex">
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5" onClick={() => { closeRef.current = true }}>
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isSubmitting ? 'Сохранение...' : 'Сохранить и закрыть'}</span>
              <span className="sm:hidden">{isSubmitting ? '...' : 'Сохранить'}</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Содержимое</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Controller name="title" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Заголовок" fieldState={fieldState} required><Input {...field} /></FormItem>
                )} />
                <Controller name="subtitle" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Подзаголовок" fieldState={fieldState}><Input {...field} /></FormItem>
                )} />
                <Controller name="linkUrl" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Ссылка" fieldState={fieldState}><Input {...field} placeholder="/catalog" /></FormItem>
                )} />
                <Controller name="buttonText" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Текст кнопки" fieldState={fieldState}><Input {...field} placeholder="Подробнее" /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Изображения</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Controller name="imageUrl" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Десктоп" fieldState={fieldState} required><ImageUpload value={field.value} onChange={field.onChange} aspect="banner" /></FormItem>
                )} />
                <Controller name="imageMobile" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Мобильная" fieldState={fieldState}><ImageUpload value={field.value} onChange={field.onChange} aspect="video" /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Параметры</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="type" control={control} render={({ field, fieldState }) => (
                <FormItem label="Тип" fieldState={fieldState} required><BaseSelect value={field.value} options={[{ label: 'Hero-слайдер', value: 'HERO' }, { label: 'Промо-баннер', value: 'PROMO' }]} onChange={(v) => field.onChange(v ?? 'HERO')} /></FormItem>
              )} />
              <Controller name="sortOrder" control={control} render={({ field, fieldState }) => (
                <FormItem label="Порядок" fieldState={fieldState}><Input type="number" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} min={0} /></FormItem>
              )} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Расписание</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="startsAt" control={control} render={({ field, fieldState }) => (
                <FormItem label="Начало" fieldState={fieldState}><DatePicker value={field.value} onChange={field.onChange} /></FormItem>
              )} />
              <Controller name="endsAt" control={control} render={({ field, fieldState }) => (
                <FormItem label="Конец" fieldState={fieldState}><DatePicker value={field.value} onChange={field.onChange} /></FormItem>
              )} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Статус</CardTitle></CardHeader>
            <CardContent>
              <Controller name="isActive" control={control} render={({ field }) => (
                <div className="flex items-center justify-between"><Label>Активен</Label><Switch checked={field.value} onCheckedChange={field.onChange} /></div>
              )} />
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
