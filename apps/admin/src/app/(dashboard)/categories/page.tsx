'use client'

import { lazy, Suspense, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { icons as lucideIcons, Plus, Pencil, Trash2, ChevronRight, ChevronDown, FolderPlus, X, GripVertical } from 'lucide-react'
import type { Nullable } from '@/shared/api/_common'
import type { Category } from '@/entities/category'
import { useCategoryListQuery, useCategoryDelete, categoryKeys } from '@/entities/category'
import { Page } from '@/widgets'
import { Button } from '@/shared/ui/shadcn/button'
import { Badge } from '@/shared/ui/shadcn/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/shared/ui/shadcn/alert-dialog'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/shadcn/tooltip'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { cn } from '@/shared/lib/utils'

const CategorySave = lazy(() => import('@/features/category-save'))

function LucideIcon({ name, className }: { name?: string; className?: string }) {
  if (!name || !(name in lucideIcons)) return null
  const Icon = lucideIcons[name as keyof typeof lucideIcons]
  return <Icon className={className} />
}

type EditorState = { entity: Nullable<Category>; defaultParentId?: string; key: number }

export default function CategoriesPage() {
  const queryClient = useQueryClient()
  const { data: categories = [], isLoading } = useCategoryListQuery()
  const { mutate: remove } = useCategoryDelete()
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set())
  const [editor, setEditor] = useState<EditorState | null>(null)

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const expandAll = () => {
    const all = new Set<string>()
    const collect = (cats: Category[]) => cats.forEach((c) => { if (c.children?.length) { all.add(c.id); collect(c.children) } })
    collect(categories)
    setExpanded(all)
  }

  const collapseAll = () => setExpanded(new Set())

  const openEditor = (entity: Nullable<Category>, defaultParentId?: string) => {
    setEditor({ entity, defaultParentId, key: Date.now() })
    if (defaultParentId) {
      setExpanded((prev) => new Set(prev).add(defaultParentId))
    }
  }

  const handleSuccess = () => {
    setEditor(null)
    queryClient.invalidateQueries({ queryKey: categoryKeys.key() })
  }

  const handleCreated = (created: Category) => {
    queryClient.invalidateQueries({ queryKey: categoryKeys.key() })
    setEditor({ entity: created, key: Date.now() })
  }

  const handleDelete = (cat: Category) => {
    remove(cat.id, {
      onSuccess: () => {
        if (editor?.entity?.id === cat.id) setEditor(null)
        queryClient.invalidateQueries({ queryKey: categoryKeys.key() })
        toast.success(`"${cat.name}" удалена`)
      },
    })
  }

  const editorTitle = editor
    ? editor.entity
      ? `Редактирование: ${editor.entity.name}`
      : editor.defaultParentId
        ? 'Новая подкатегория'
        : 'Новая категория'
    : ''

  const totalCount = (cats: Category[]): number => cats.reduce((sum, c) => sum + 1 + totalCount(c.children ?? []), 0)

  function renderTree(cats: Category[], level = 0) {
    return cats.map((cat) => {
      const hasChildren = cat.children?.length > 0
      const isOpen = expanded.has(cat.id)
      const isEditing = editor?.entity?.id === cat.id
      const childCount = cat.children?.length ?? 0

      return (
        <div key={cat.id}>
          <div
            className={cn(
              'flex items-center gap-2 py-2 px-3 group transition-colors border-l-2',
              isEditing
                ? 'bg-primary/5 border-l-primary'
                : 'border-l-transparent hover:bg-muted/50',
            )}
            style={{ paddingLeft: `${12 + level * 28}px` }}
          >
            {/* Expand */}
            <button
              type="button"
              onClick={() => toggleExpand(cat.id)}
              className={cn(
                'shrink-0 rounded-md p-1 transition-colors',
                hasChildren ? 'hover:bg-muted' : 'invisible',
              )}
            >
              {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </button>

            {/* Icon */}
            <div className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
              level === 0 ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
            )}>
              {cat.icon && cat.icon in lucideIcons
                ? <LucideIcon name={cat.icon} className="h-4 w-4" />
                : <span className="text-xs font-bold">{cat.name[0]}</span>
              }
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={cn('text-sm truncate', level === 0 && 'font-medium')}>{cat.name}</span>
                {!cat.isActive && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Скрыта</Badge>}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                <span>/{cat.slug}</span>
                {hasChildren && <span>&middot; {childCount} подкат.</span>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditor(null, cat.id)}>
                    <FolderPlus className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Подкатегория</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditor(cat)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">Редактировать</TooltipContent>
              </Tooltip>
              <AlertDialog>
                <Tooltip>
                  <AlertDialogTrigger asChild>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </TooltipTrigger>
                  </AlertDialogTrigger>
                  <TooltipContent side="top">Удалить</TooltipContent>
                </Tooltip>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Удалить &laquo;{cat.name}&raquo;?</AlertDialogTitle>
                    <AlertDialogDescription>
                      {hasChildren
                        ? `У этой категории ${childCount} подкатегорий. Все они станут корневыми.`
                        : 'Это действие нельзя отменить.'}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Отмена</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(cat)}>Удалить</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* Children */}
          {hasChildren && isOpen && renderTree(cat.children, level + 1)}
        </div>
      )
    })
  }

  return (
    <Page
      title="Категории"
      actions={
        <Button onClick={() => openEditor(null)}>
          <Plus className="h-4 w-4" /> Добавить категорию
        </Button>
      }
    >
      <div className={cn('grid grid-cols-1 gap-6', editor ? 'lg:grid-cols-5' : '')}>
        {/* Tree */}
        <div className={cn(editor ? 'lg:col-span-3' : '')}>
          <Card>
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2 border-b">
              <span className="text-sm text-muted-foreground">
                {isLoading ? 'Загрузка...' : `${totalCount(categories)} категорий`}
              </span>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={expandAll}>Развернуть</Button>
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={collapseAll}>Свернуть</Button>
              </div>
            </div>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-4 space-y-3">
                  {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : categories.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-3">Категорий пока нет</p>
                  <Button variant="outline" onClick={() => openEditor(null)}>
                    <Plus className="h-4 w-4" /> Создать первую категорию
                  </Button>
                </div>
              ) : (
                <div className="divide-y">{renderTree(categories)}</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Editor panel */}
        {editor && (
          <div className="lg:col-span-2">
            <Card className="sticky top-20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle className="text-sm font-medium">{editorTitle}</CardTitle>
                <Button variant="ghost" size="icon" className="h-7 w-7 -mr-2" onClick={() => setEditor(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="pt-0">
                <Suspense fallback={<div className="space-y-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>}>
                  <CategorySave
                    key={editor.key}
                    entity={editor.entity}
                    defaultParentId={editor.defaultParentId}
                    onSuccess={handleSuccess}
                    onCreated={handleCreated}
                    onCancel={() => setEditor(null)}
                  />
                </Suspense>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Page>
  )
}
