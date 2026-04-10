'use client'

import { useState, useMemo } from 'react'
import { icons as lucideIcons } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Input } from '@/shared/ui/shadcn/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/shadcn/popover'
import { X, Search } from 'lucide-react'

const ICON_GROUPS: { label: string; icons: string[] }[] = [
  {
    label: 'Дом и мебель',
    icons: ['Home', 'Sofa', 'Armchair', 'BedDouble', 'Lamp', 'LampDesk', 'DoorOpen', 'Bath', 'ShowerHead', 'Blinds', 'Fan', 'AirVent', 'Lightbulb', 'Plug', 'Lock', 'Key', 'Fence'],
  },
  {
    label: 'Кухня и еда',
    icons: ['UtensilsCrossed', 'CookingPot', 'Refrigerator', 'Microwave', 'Coffee', 'CupSoda', 'Wine', 'Apple', 'Salad', 'IceCream', 'Cake', 'Soup', 'Beef', 'Egg', 'Cherry', 'Grape', 'Banana', 'Wheat'],
  },
  {
    label: 'Одежда и аксессуары',
    icons: ['Shirt', 'ShoppingBag', 'Watch', 'Glasses', 'Gem', 'Crown', 'Ribbon', 'Footprints', 'Umbrella', 'Backpack', 'Briefcase', 'Wallet'],
  },
  {
    label: 'Красота и здоровье',
    icons: ['Sparkles', 'Heart', 'Droplets', 'SprayCan', 'Scissors', 'Brush', 'Paintbrush', 'Pill', 'Syringe', 'Stethoscope', 'Activity', 'Dumbbell', 'PersonStanding'],
  },
  {
    label: 'Дети и игрушки',
    icons: ['Baby', 'ToyBrick', 'Gamepad2', 'Puzzle', 'Blocks', 'Shapes', 'Lollipop', 'PartyPopper', 'Balloon', 'Gift'],
  },
  {
    label: 'Животные и природа',
    icons: ['Dog', 'Cat', 'Bird', 'Fish', 'Bug', 'Flower2', 'Leaf', 'TreePine', 'Trees', 'Sprout', 'Clover', 'Mountain', 'Waves', 'Sun', 'Moon', 'Cloud', 'Snowflake', 'Flame', 'Wind', 'Rainbow'],
  },
  {
    label: 'Электроника',
    icons: ['Tv', 'Monitor', 'Laptop', 'Smartphone', 'Tablet', 'Headphones', 'Speaker', 'Camera', 'Printer', 'Cpu', 'HardDrive', 'Wifi', 'Bluetooth', 'Battery', 'Zap', 'Cable'],
  },
  {
    label: 'Инструменты и ремонт',
    icons: ['Wrench', 'Hammer', 'Drill', 'Ruler', 'PaintBucket', 'Pipette', 'Bolt', 'Cog', 'Construction', 'HardHat', 'Shovel', 'Axe'],
  },
  {
    label: 'Транспорт',
    icons: ['Car', 'Truck', 'Bike', 'Bus', 'Plane', 'Ship', 'TrainFront', 'Fuel', 'ParkingCircle', 'Navigation'],
  },
  {
    label: 'Спорт и отдых',
    icons: ['Dumbbell', 'Trophy', 'Medal', 'Target', 'Swords', 'Tent', 'Compass', 'Map', 'Binoculars', 'Volleyball', 'Timer'],
  },
  {
    label: 'Канцелярия и образование',
    icons: ['BookOpen', 'BookCopy', 'Notebook', 'Pen', 'Pencil', 'Eraser', 'Palette', 'Ruler', 'Calculator', 'GraduationCap', 'School', 'Library'],
  },
  {
    label: 'Прочее',
    icons: ['Package', 'Box', 'Tag', 'Star', 'Music', 'Globe', 'Clock', 'Calendar', 'Phone', 'Mail', 'MapPin', 'Flag', 'Shield', 'Recycle', 'Trash2', 'Archive'],
  },
]

interface IconPickerProps {
  value?: string
  onChange: (icon: string) => void
}

export function IconPicker({ value, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  const filteredGroups = useMemo(() => {
    if (!search) return ICON_GROUPS.map((g) => ({ ...g, icons: g.icons.filter((n) => n in lucideIcons) })).filter((g) => g.icons.length > 0)
    const q = search.toLowerCase()
    const matched = Object.keys(lucideIcons).filter((n) => n.toLowerCase().includes(q)).slice(0, 80)
    return matched.length > 0 ? [{ label: 'Результаты поиска', icons: matched }] : []
  }, [search])

  const SelectedIcon = value && value in lucideIcons ? lucideIcons[value as keyof typeof lucideIcons] : null

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex items-center gap-2 rounded-md border px-3 py-2 text-sm w-full hover:bg-accent transition-colors',
            !value && 'text-muted-foreground',
          )}
        >
          {SelectedIcon ? (
            <>
              <SelectedIcon className="h-4 w-4" />
              <span className="flex-1 text-left">{value}</span>
              <X className="h-3 w-3 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); onChange('') }} />
            </>
          ) : (
            <span>Выберите иконку</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0 pointer-events-auto" align="start" onOpenAutoFocus={(e) => e.preventDefault()}>
        <div className="p-2 border-b">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Поиск иконки..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8"
            />
          </div>
        </div>
        <div className="h-72 overflow-y-auto overscroll-contain p-2 space-y-3">
          {filteredGroups.map((group) => (
            <div key={group.label}>
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60 px-1 mb-1.5">{group.label}</p>
              <div className="grid grid-cols-8 gap-0.5">
                {group.icons.map((name) => {
                  const Icon = lucideIcons[name as keyof typeof lucideIcons]
                  if (!Icon) return null
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => { onChange(name); setOpen(false); setSearch('') }}
                      className={cn(
                        'flex items-center justify-center rounded-md p-2 transition-colors hover:bg-accent',
                        value === name && 'bg-primary/10 text-primary ring-1 ring-primary',
                      )}
                      title={name}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          {filteredGroups.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-4">Ничего не найдено</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
