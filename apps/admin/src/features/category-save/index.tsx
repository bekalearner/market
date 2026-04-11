'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Nullable } from '@/shared/api/_common'
import type { Category } from '@/entities/category'
import { categoryDefaultValues, categoryFormSchema, useCategoryAdd, useCategoryEdit, useCategoryListQuery, categoryService } from '@/entities/category'
import { FormItem, IconPicker, ImageUpload, CategoryTreeSelect } from '@/shared/ui/form'
import { Input } from '@/shared/ui/shadcn/input'
import { Textarea } from '@/shared/ui/shadcn/textarea'
import { Button } from '@/shared/ui/shadcn/button'
import { Switch } from '@/shared/ui/shadcn/switch'
import { Label } from '@/shared/ui/shadcn/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/shadcn/tabs'
import { Checkbox } from '@/shared/ui/shadcn/checkbox'
import { Badge } from '@/shared/ui/shadcn/badge'
import { Save, Search } from 'lucide-react'
import { useAttributeGroupListQuery } from '@/entities/attribute-group'
import type { AttributeGroup } from '@market/shared-types'
import { cn } from '@/shared/lib/utils'

const TYPE_LABELS: Record<string, { label: string; color: string }> = {
  SELECT: { label: 'Список', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },

  BOOLEAN: { label: 'Да/Нет', color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
  TEXT: { label: 'Текст', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  NUMBER: { label: 'Число', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' },
}

type Props = {
  entity: Nullable<Category>
  defaultParentId?: string | null
  onSuccess: () => void
  onCreated?: (created: Category) => void
  onCancel: () => void
}

export default function CategorySave({ entity, defaultParentId, onSuccess, onCreated, onCancel }: Props) {
  const defaults = categoryDefaultValues(entity)
  if (!entity && defaultParentId) defaults.parentId = defaultParentId

  const form = useForm({
    resolver: zodResolver(categoryFormSchema()),
    defaultValues: defaults,
  })
  const { control, handleSubmit, formState: { isSubmitting }, setFocus } = form

  const addMutation = useCategoryAdd()
  const editMutation = useCategoryEdit()
  const { data: categories = [] } = useCategoryListQuery()
  const queryClient = useQueryClient()

  const { data: allGroups = [] } = useAttributeGroupListQuery()

  const { data: linkedGroups } = useQuery<AttributeGroup[]>({
    queryKey: ['category-attribute-groups', entity?.id],
    queryFn: () => categoryService.getSpecGroups(entity!.id),
    enabled: !!entity?.id,
  })

  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([])
  const [attrSearch, setAttrSearch] = useState('')
  const linkedLoaded = useRef(false)

  useEffect(() => {
    if (linkedGroups && !linkedLoaded.current) {
      setSelectedGroupIds(linkedGroups.map((g) => g.id))
      linkedLoaded.current = true
    }
  }, [linkedGroups])

  const syncGroupsMutation = useMutation({
    mutationFn: ({ categoryId, groups }: { categoryId: string; groups: { attributeGroupId: string; sortOrder: number }[] }) =>
      categoryService.syncSpecGroups(categoryId, groups),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['category-attribute-groups'] }),
  })

  const toggleGroup = (groupId: string) => {
    setSelectedGroupIds((prev) =>
      prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId],
    )
  }

  const filteredGroups = allGroups.filter((g) =>
    !attrSearch || g.name.toLowerCase().includes(attrSearch.toLowerCase()),
  )

  const sortedGroups = [...filteredGroups].sort((a, b) => {
    const aS = selectedGroupIds.includes(a.id) ? 0 : 1
    const bS = selectedGroupIds.includes(b.id) ? 0 : 1
    return aS !== bS ? aS - bS : a.name.localeCompare(b.name)
  })

  useEffect(() => { setFocus('name') }, [setFocus])

  const closeRef = useRef(false)

  const onSubmit = handleSubmit(async (data) => {
    try {
      const groups = selectedGroupIds.map((id, i) => ({ attributeGroupId: id, sortOrder: i }))
      if (entity?.id) {
        await editMutation.mutateAsync({ id: entity.id, data })
        await syncGroupsMutation.mutateAsync({ categoryId: entity.id, groups })
        toast.success('Категория обновлена')
      } else {
        const created = await addMutation.mutateAsync(data)
        if (selectedGroupIds.length > 0 && created?.id) {
          await syncGroupsMutation.mutateAsync({ categoryId: created.id, groups })
        }
        toast.success('Категория создана')
        if (closeRef.current) { onSuccess(); return }
        if (onCreated && created) { onCreated(created); return }
      }
    } catch {
      toast.error('Ошибка при сохранении')
    }
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Controller name="name" control={control} render={({ field, fieldState }) => (
        <FormItem label="Название" fieldState={fieldState} required>
          <Input {...field} placeholder="Например: Бытовая химия" />
        </FormItem>
      )} />

      <div className="grid grid-cols-2 gap-3">
        <Controller name="icon" control={control} render={({ field, fieldState }) => (
          <FormItem label="Иконка" fieldState={fieldState}>
            <IconPicker value={field.value} onChange={field.onChange} />
          </FormItem>
        )} />
        <Controller name="parentId" control={control} render={({ field, fieldState }) => (
          <FormItem label="Родитель" fieldState={fieldState}>
            <CategoryTreeSelect value={field.value} categories={categories} onChange={field.onChange} excludeId={entity?.id} placeholder="Корневая" />
          </FormItem>
        )} />
      </div>

      <Tabs defaultValue="main" className="w-full">
        <TabsList className="w-full">
          <TabsTrigger value="main" className="flex-1">Основное</TabsTrigger>
          <TabsTrigger value="attributes" className="flex-1 gap-1.5">
            Характеристики
            {selectedGroupIds.length > 0 && (
              <Badge variant="secondary" className="h-5 min-w-5 px-1.5 text-[10px]">{selectedGroupIds.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="seo" className="flex-1">SEO</TabsTrigger>
        </TabsList>

        <TabsContent value="main" className="space-y-4 pt-3">
          <Controller name="slug" control={control} render={({ field, fieldState }) => (
            <FormItem label="URL (slug)" fieldState={fieldState}>
              <Input {...field} placeholder="auto-slug" />
            </FormItem>
          )} />
          <Controller name="description" control={control} render={({ field, fieldState }) => (
            <FormItem label="Описание" fieldState={fieldState}>
              <Textarea {...field} rows={2} placeholder="Краткое описание категории" />
            </FormItem>
          )} />
          <Controller name="image" control={control} render={({ field, fieldState }) => (
            <FormItem label="Изображение" fieldState={fieldState}>
              <ImageUpload value={field.value} onChange={field.onChange} aspect="video" />
            </FormItem>
          )} />
          <div className="flex items-center justify-between">
            <Controller name="isActive" control={control} render={({ field }) => (
              <div className="flex items-center gap-2">
                <Switch checked={field.value} onCheckedChange={field.onChange} />
                <Label>Активна</Label>
              </div>
            )} />
            <Controller name="sortOrder" control={control} render={({ field }) => (
              <div className="flex items-center gap-2">
                <Label className="text-muted-foreground">Порядок:</Label>
                <Input type="number" value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} min={0} className="w-20 h-8" />
              </div>
            )} />
          </div>
        </TabsContent>

        <TabsContent value="attributes" className="pt-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground flex-1">
                Выберите характеристики для товаров в этой категории
              </p>
              {selectedGroupIds.length > 0 && (
                <button type="button" className="text-xs text-muted-foreground hover:text-destructive" onClick={() => setSelectedGroupIds([])}>
                  Снять все
                </button>
              )}
            </div>

            {allGroups.length > 5 && (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={attrSearch} onChange={(e) => setAttrSearch(e.target.value)} placeholder="Поиск по названию..." className="pl-9" />
              </div>
            )}

            {sortedGroups.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                {allGroups.length === 0 ? 'Нет характеристик. Создайте их в разделе «Характеристики».' : 'Ничего не найдено'}
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
                {sortedGroups.map((group) => {
                  const isSelected = selectedGroupIds.includes(group.id)
                  const t = TYPE_LABELS[group.type] ?? { label: group.type, color: 'bg-gray-100 text-gray-600' }
                  return (
                    <label key={group.id} className={cn(
                      'flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors',
                      isSelected ? 'border-primary/50 bg-primary/5' : 'hover:bg-accent/50',
                    )}>
                      <Checkbox checked={isSelected} onCheckedChange={() => toggleGroup(group.id)} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm truncate">{group.name}</span>
                          <Badge variant="secondary" className={cn('text-[10px] px-1.5 py-0 shrink-0', t.color)}>{t.label}</Badge>
                        </div>
                        {group.values.length > 0 && (
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {group.values.slice(0, 5).join(', ')}{group.values.length > 5 ? ` +${group.values.length - 5}` : ''}
                          </p>
                        )}
                      </div>
                    </label>
                  )
                })}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="seo" className="space-y-4 pt-3">
          <Controller name="meta.title" control={control} render={({ field, fieldState }) => (
            <FormItem label="Meta Title" fieldState={fieldState}>
              <Input {...field} placeholder="Заголовок для поисковых систем" />
            </FormItem>
          )} />
          <Controller name="meta.description" control={control} render={({ field, fieldState }) => (
            <FormItem label="Meta Description" fieldState={fieldState}>
              <Textarea {...field} rows={2} placeholder="Описание для поисковых систем" />
            </FormItem>
          )} />
        </TabsContent>
      </Tabs>

      <div className="flex gap-2 pt-3 border-t">
        <Button type="submit" disabled={isSubmitting} className="flex-1 gap-2">
          <Save className="h-4 w-4" />
          {isSubmitting ? 'Сохранение...' : 'Сохранить и закрыть'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>Отмена</Button>
      </div>
    </form>
  )
}
