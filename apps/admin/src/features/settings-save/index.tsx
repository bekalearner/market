'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Check, Save, Store, Phone, MapPin, Palette, Search } from 'lucide-react'
import { Textarea } from '@/shared/ui/shadcn/textarea'
import { settingsDefaultValues, settingsFormSchema, useSettingsQuery, useSettingsUpdate } from '@/entities/settings'
import { FormItem, BaseInputNumber, ImageUpload } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Button } from '@/shared/ui/shadcn/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { cn } from '@/shared/lib/utils'

const COLOR_PRESETS = [
  { name: 'Оранжевый', value: 'orange', hex: '#f97316' },
  { name: 'Красный', value: 'red', hex: '#ef4444' },
  { name: 'Розовый', value: 'rose', hex: '#f43f5e' },
  { name: 'Фиолетовый', value: 'violet', hex: '#8b5cf6' },
  { name: 'Индиго', value: 'indigo', hex: '#6366f1' },
  { name: 'Синий', value: 'blue', hex: '#3b82f6' },
  { name: 'Голубой', value: 'sky', hex: '#0ea5e9' },
  { name: 'Бирюзовый', value: 'teal', hex: '#14b8a6' },
  { name: 'Зелёный', value: 'emerald', hex: '#10b981' },
  { name: 'Лайм', value: 'lime', hex: '#84cc16' },
  { name: 'Жёлтый', value: 'amber', hex: '#f59e0b' },
  { name: 'Серый', value: 'slate', hex: '#64748b' },
]

export default function SettingsSave() {
  const { data: settings, isLoading } = useSettingsQuery()
  const updateMutation = useSettingsUpdate()

  const form = useForm({
    resolver: zodResolver(settingsFormSchema()),
    defaultValues: settingsDefaultValues(settings ?? null),
    values: settings ? settingsDefaultValues(settings) : undefined,
  })
  const { control, handleSubmit, formState: { isSubmitting } } = form

  const onSubmit = handleSubmit(async (data) => {
    try {
      await updateMutation.mutateAsync(data)
      toast.success('Настройки сохранены')
    } catch { toast.error('Ошибка при сохранении') }
  })

  if (isLoading) return <div className="space-y-6"><Skeleton className="h-12 w-full" /><div className="grid grid-cols-3 gap-6"><Skeleton className="col-span-2 h-96" /><Skeleton className="h-96" /></div></div>

  return (
    <form onSubmit={onSubmit}>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium truncate">Настройки магазина</span>
          <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 shrink-0">
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isSubmitting ? 'Сохранение...' : 'Сохранить'}</span>
            <span className="sm:hidden">{isSubmitting ? '...' : 'Сохранить'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Store info */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Store className="h-4 w-4" /> Магазин</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="storeName" control={control} render={({ field, fieldState }) => (
                <FormItem label="Название" fieldState={fieldState} required><Input {...field} /></FormItem>
              )} />
              <Controller name="tagline" control={control} render={({ field, fieldState }) => (
                <FormItem label="Слоган" fieldState={fieldState}><Input {...field} placeholder="Всё для вашего дома" /></FormItem>
              )} />
              <Controller name="address" control={control} render={({ field, fieldState }) => (
                <FormItem label="Адрес" fieldState={fieldState}><Input {...field} placeholder="Адрес магазина" /></FormItem>
              )} />
              <Controller name="workingHours" control={control} render={({ field, fieldState }) => (
                <FormItem label="Часы работы" fieldState={fieldState}><Input {...field} placeholder="Пн-Сб: 09:00 - 18:00" /></FormItem>
              )} />
            </CardContent>
          </Card>

          {/* Contacts */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Phone className="h-4 w-4" /> Контакты</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Controller name="phone" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Телефон" fieldState={fieldState} required><Input {...field} placeholder="+996 555 123 456" /></FormItem>
                )} />
                <Controller name="email" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Email" fieldState={fieldState}><Input {...field} placeholder="email@example.com" /></FormItem>
                )} />
                <Controller name="whatsapp" control={control} render={({ field, fieldState }) => (
                  <FormItem label="WhatsApp" fieldState={fieldState}><Input {...field} placeholder="+996555123456" /></FormItem>
                )} />
                <Controller name="telegram" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Telegram" fieldState={fieldState}><Input {...field} placeholder="@mystore" /></FormItem>
                )} />
                <Controller name="instagram" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Instagram" fieldState={fieldState}><Input {...field} placeholder="@mystore.kg" /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          {/* Theme */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Palette className="h-4 w-4" /> Основной цвет</CardTitle></CardHeader>
            <CardContent>
              <Controller name="primaryColor" control={control} render={({ field }) => (
                <div className="grid grid-cols-6 gap-3">
                  {COLOR_PRESETS.map((color) => {
                    const isSelected = field.value === color.value
                    return (
                      <button key={color.value} type="button" onClick={() => field.onChange(color.value)}
                        className={cn('group flex flex-col items-center gap-1.5 rounded-lg border-2 p-3 transition-all', isSelected ? 'border-foreground shadow-sm' : 'border-transparent hover:border-border')}>
                        <div className="h-10 w-10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110" style={{ backgroundColor: color.hex }}>
                          {isSelected && <Check className="h-5 w-5 text-white" />}
                        </div>
                        <span className="text-xs text-muted-foreground">{color.name}</span>
                      </button>
                    )
                  })}
                </div>
              )} />
            </CardContent>
          </Card>

          {/* SEO */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Search className="h-4 w-4" /> SEO</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Controller name="seoTitle" control={control} render={({ field, fieldState }) => (
                <FormItem label="Meta Title (главная страница)" fieldState={fieldState}>
                  <Input {...field} placeholder="Название магазина — Слоган" />
                  <p className="text-xs text-muted-foreground mt-1">Заголовок сайта в поисковиках. Если пусто — используется название магазина.</p>
                </FormItem>
              )} />
              <Controller name="seoDescription" control={control} render={({ field, fieldState }) => (
                <FormItem label="Meta Description (главная страница)" fieldState={fieldState}>
                  <Textarea {...field} placeholder="Интернет-магазин товаров для дома в Кыргызстане..." rows={3} />
                  <p className="text-xs text-muted-foreground mt-1">Описание сайта в поисковиках (до 160 символов).</p>
                </FormItem>
              )} />
            </CardContent>
          </Card>

          {/* Map */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Карта</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Controller name="mapLat" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Широта" fieldState={fieldState}><BaseInputNumber value={field.value} onChange={field.onChange} step={0.0001} /></FormItem>
                )} />
                <Controller name="mapLng" control={control} render={({ field, fieldState }) => (
                  <FormItem label="Долгота" fieldState={fieldState}><BaseInputNumber value={field.value} onChange={field.onChange} step={0.0001} /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Логотип</CardTitle></CardHeader>
            <CardContent>
              <Controller name="logoUrl" control={control} render={({ field }) => (
                <ImageUpload value={field.value} onChange={field.onChange} aspect="square" />
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Favicon</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <Controller name="faviconUrl" control={control} render={({ field }) => (
                <ImageUpload value={field.value} onChange={field.onChange} aspect="square" />
              )} />
              <p className="text-xs text-muted-foreground">Иконка сайта в браузере и поиске. Рекомендуется: 32x32 или 192x192 px, формат PNG, ICO или SVG.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
