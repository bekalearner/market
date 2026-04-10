'use client'

import { useState } from 'react'
import { icons as lucideIcons, Check, ChevronRight, ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Checkbox } from '@/shared/ui/shadcn/checkbox'

interface TreeNode {
  id: string
  name: string
  icon?: string | null
  children?: TreeNode[]
}

interface CategoryTreeMultiselectProps {
  value: string[]
  categories: TreeNode[]
  onChange: (ids: string[]) => void
}

function LucideIcon({ name, className }: { name?: string | null; className?: string }) {
  if (!name || !(name in lucideIcons)) return null
  const Icon = lucideIcons[name as keyof typeof lucideIcons]
  return <Icon className={className} />
}

function TreeItems({
  items, level, selected, expanded, toggleExpand, onToggle,
}: {
  items: TreeNode[]; level: number; selected: string[]; expanded: Set<string>
  toggleExpand: (id: string) => void; onToggle: (id: string) => void
}) {
  return (
    <>
      {items.map((cat) => {
        const children = cat.children ?? []
        const hasChildren = children.length > 0
        const isOpen = expanded.has(cat.id)
        const isChecked = selected.includes(cat.id)

        return (
          <div key={cat.id}>
            <div
              className="flex items-center gap-1 rounded-md py-1.5 hover:bg-accent/50 transition-colors"
              style={{ paddingLeft: `${4 + level * 20}px` }}
            >
              {hasChildren ? (
                <button type="button" onClick={() => toggleExpand(cat.id)} className="shrink-0 rounded p-0.5 hover:bg-muted">
                  {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </button>
              ) : (
                <span className="w-[22px] shrink-0" />
              )}
              <label className="flex flex-1 items-center gap-2 cursor-pointer min-w-0 pr-2">
                <Checkbox checked={isChecked} onCheckedChange={() => onToggle(cat.id)} />
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-primary/10 text-primary">
                  {cat.icon && cat.icon in lucideIcons
                    ? <LucideIcon name={cat.icon} className="h-3 w-3" />
                    : <span className="text-[9px] font-bold">{cat.name[0]}</span>
                  }
                </span>
                <span className="text-sm truncate">{cat.name}</span>
              </label>
            </div>
            {hasChildren && isOpen && (
              <TreeItems items={children} level={level + 1} selected={selected} expanded={expanded} toggleExpand={toggleExpand} onToggle={onToggle} />
            )}
          </div>
        )
      })}
    </>
  )
}

export function CategoryTreeMultiselect({ value, categories, onChange }: CategoryTreeMultiselectProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const onToggle = (id: string) => {
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
  }

  const countText = value.length > 0 ? `${value.length} выбрано` : 'Не привязан к категориям'

  return (
    <div className="rounded-lg border">
      <div className="px-3 py-2 border-b bg-muted/30">
        <span className="text-xs text-muted-foreground">{countText}</span>
      </div>
      <div className="max-h-56 overflow-y-auto p-1">
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-3">Нет категорий</p>
        ) : (
          <TreeItems items={categories} level={0} selected={value} expanded={expanded} toggleExpand={toggleExpand} onToggle={onToggle} />
        )}
      </div>
    </div>
  )
}
