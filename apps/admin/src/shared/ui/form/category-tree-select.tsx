'use client'

import { useState } from 'react'
import { icons as lucideIcons, Check, ChevronRight, ChevronDown, ChevronsUpDown, X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/shadcn/popover'

interface TreeNode {
  id: string
  name: string
  icon?: string | null
  children?: TreeNode[]
}

interface CategoryTreeSelectProps {
  value: string | null
  categories: TreeNode[]
  onChange: (value: string | null) => void
  placeholder?: string
  excludeId?: string
}

function LucideIcon({ name, className }: { name?: string | null; className?: string }) {
  if (!name || !(name in lucideIcons)) return null
  const Icon = lucideIcons[name as keyof typeof lucideIcons]
  return <Icon className={className} />
}

function findNode(cats: TreeNode[], id: string): TreeNode | null {
  for (const c of cats) {
    if (c.id === id) return c
    if (c.children) {
      const found = findNode(c.children, id)
      if (found) return found
    }
  }
  return null
}

function TreeItems({
  items,
  level,
  selected,
  excludeId,
  expanded,
  toggleExpand,
  onSelect,
}: {
  items: TreeNode[]
  level: number
  selected: string | null
  excludeId?: string
  expanded: Set<string>
  toggleExpand: (id: string) => void
  onSelect: (id: string) => void
}) {
  return (
    <>
      {items
        .filter((c) => c.id !== excludeId)
        .map((cat) => {
          const children = cat.children?.filter((c) => c.id !== excludeId) ?? []
          const hasChildren = children.length > 0
          const isOpen = expanded.has(cat.id)

          return (
            <div key={cat.id}>
              <div
                className={cn(
                  'flex w-full items-center gap-1 rounded-md text-sm hover:bg-accent transition-colors',
                  selected === cat.id && 'bg-accent',
                )}
                style={{ paddingLeft: `${4 + level * 16}px` }}
              >
                {hasChildren ? (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); toggleExpand(cat.id) }}
                    className="shrink-0 rounded p-1 hover:bg-muted-foreground/10"
                  >
                    {isOpen
                      ? <ChevronDown className="h-3 w-3 text-muted-foreground" />
                      : <ChevronRight className="h-3 w-3 text-muted-foreground" />
                    }
                  </button>
                ) : (
                  <span className="w-5 shrink-0" />
                )}
                <button
                  type="button"
                  onClick={() => onSelect(cat.id)}
                  className="flex flex-1 items-center gap-2 py-1.5 pr-2 min-w-0"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-primary/10 text-primary">
                    {cat.icon && cat.icon in lucideIcons ? <LucideIcon name={cat.icon} className="h-3 w-3" /> : <span className="text-[10px] font-bold">{cat.name[0]}</span>}
                  </span>
                  <span className="flex-1 text-left truncate">{cat.name}</span>
                  {selected === cat.id && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                </button>
              </div>
              {hasChildren && isOpen && (
                <TreeItems
                  items={children}
                  level={level + 1}
                  selected={selected}
                  excludeId={excludeId}
                  expanded={expanded}
                  toggleExpand={toggleExpand}
                  onSelect={onSelect}
                />
              )}
            </div>
          )
        })}
    </>
  )
}

export function CategoryTreeSelect({ value, categories, onChange, placeholder = 'Выберите категорию', excludeId }: CategoryTreeSelectProps) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const selected = value ? findNode(categories, value) : null

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const handleSelect = (id: string) => {
    onChange(id === value ? null : id)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background hover:bg-accent/50 transition-colors',
            !selected && 'text-muted-foreground',
          )}
        >
          {selected ? (
            <span className="flex items-center gap-2 truncate">
              {selected.icon && <LucideIcon name={selected.icon} className="h-3.5 w-3.5 text-primary" />}
              {selected.name}
            </span>
          ) : (
            <span>{placeholder}</span>
          )}
          <div className="flex items-center gap-1 shrink-0">
            {selected && (
              <X
                className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground"
                onClick={(e) => { e.stopPropagation(); onChange(null) }}
              />
            )}
            <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-1 pointer-events-auto"
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <div className="max-h-64 overflow-y-auto overscroll-contain">
          <button
            type="button"
            onClick={() => { onChange(null); setOpen(false) }}
            className={cn(
              'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent transition-colors',
              !value && 'bg-accent',
            )}
          >
            <span className="w-5 shrink-0" />
            <span>Нет (корневая)</span>
            {!value && <Check className="h-3.5 w-3.5 text-primary ml-auto shrink-0" />}
          </button>
          <TreeItems
            items={categories}
            level={0}
            selected={value}
            excludeId={excludeId}
            expanded={expanded}
            toggleExpand={toggleExpand}
            onSelect={handleSelect}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
