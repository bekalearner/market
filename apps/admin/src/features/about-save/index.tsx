'use client'

import { useForm, Controller, useFieldArray } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Plus, Trash2, Save, Building2, BarChart3, Star } from 'lucide-react'
import { api } from '@/shared/api/client'
import { IconPicker } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Textarea } from '@/shared/ui/shadcn/textarea'
import { Button } from '@/shared/ui/shadcn/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'

type AboutForm = {
  description: string
  features: { icon: string; title: string; text: string }[]
  stats: { value: string; label: string }[]
}

const aboutApi = {
  get: () => api.get('/admin/about').then((r) => r.data.data ?? r.data),
  update: (data: AboutForm) => api.patch('/admin/about', data).then((r) => r.data.data ?? r.data),
}

const emptyForm: AboutForm = { description: '', features: [], stats: [] }

export default function AboutSave() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['admin-about'], queryFn: aboutApi.get })
  const mutation = useMutation({ mutationFn: aboutApi.update })

  const about: AboutForm = data
    ? {
        description: data.description ?? '',
        features: (data.features ?? []).map((f: Record<string, string>) => ({
          icon: f.icon ?? '',
          title: f.title ?? '',
          text: f.text ?? '',
        })),
        stats: data.stats ?? [],
      }
    : emptyForm

  const form = useForm<AboutForm>({ defaultValues: about, values: about })
  const { control, handleSubmit, formState: { isSubmitting } } = form
  const features = useFieldArray({ control, name: 'features' })
  const stats = useFieldArray({ control, name: 'stats' })

  const onSubmit = handleSubmit(async (formData) => {
    try {
      await mutation.mutateAsync(formData)
      queryClient.invalidateQueries({ queryKey: ['admin-about'] })
      toast.success('Страница "О компании" сохранена')
    } catch { toast.error('Ошибка при сохранении') }
  })

  if (isLoading) return <div className="space-y-6"><Skeleton className="h-12 w-full" /><Skeleton className="h-96 w-full" /></div>

  return (
    <form onSubmit={onSubmit}>
      <div className="sticky top-[57px] z-20 -mx-6 -mt-6 mb-6 border-b bg-background px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium truncate">О компании</span>
          <Button type="submit" size="sm" disabled={isSubmitting} className="gap-1.5 shrink-0">
            <Save className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isSubmitting ? 'Сохранение...' : 'Сохранить'}</span>
            <span className="sm:hidden">{isSubmitting ? '...' : 'Сохранить'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Описание компании</CardTitle></CardHeader>
            <CardContent>
              <Controller name="description" control={control} render={({ field }) => (
                <Textarea {...field} rows={6} placeholder="Расскажите о вашей компании. Каждый абзац с новой строки." />
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><Star className="h-4 w-4" /> Преимущества</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={() => features.append({ icon: '', title: '', text: '' })}>
                <Plus className="h-3.5 w-3.5" /> Добавить
              </Button>
            </CardHeader>
            <CardContent>
              {features.fields.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Добавьте преимущества вашей компании</p>
              ) : (
                <div className="space-y-3">
                  {features.fields.map((f, i) => (
                    <div key={f.id} className="rounded-lg border p-3 space-y-2">
                      <div className="flex gap-2">
                        <Controller
                          name={`features.${i}.icon`}
                          control={control}
                          render={({ field }) => (
                            <div className="w-48 shrink-0">
                              <IconPicker value={field.value} onChange={field.onChange} />
                            </div>
                          )}
                        />
                        <Controller name={`features.${i}.title`} control={control} render={({ field }) => (
                          <Input {...field} placeholder="Заголовок" className="font-medium" />
                        )} />
                        <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => features.remove(i)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                      <Controller name={`features.${i}.text`} control={control} render={({ field }) => (
                        <Textarea {...field} rows={2} placeholder="Описание преимущества" />
                      )} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2"><BarChart3 className="h-4 w-4" /> Статистика</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={() => stats.append({ value: '', label: '' })}>
                <Plus className="h-3.5 w-3.5" /> Добавить
              </Button>
            </CardHeader>
            <CardContent>
              {stats.fields.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">Добавьте числа</p>
              ) : (
                <div className="space-y-2">
                  {stats.fields.map((f, i) => (
                    <div key={f.id} className="flex gap-2 items-center">
                      <Controller name={`stats.${i}.value`} control={control} render={({ field }) => (
                        <Input {...field} placeholder="1000+" className="w-24 font-bold" />
                      )} />
                      <Controller name={`stats.${i}.label`} control={control} render={({ field }) => (
                        <Input {...field} placeholder="товаров" className="flex-1" />
                      )} />
                      <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => stats.remove(i)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
