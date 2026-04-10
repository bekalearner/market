'use client'

import type { SelectOption } from '@/shared/api/_common'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/shadcn/select'

type BaseSelectProps<T extends string = string> = {
  value: T | null
  options: SelectOption<T>[]
  onChange: (value: T | null) => void
  placeholder?: string
  disabled?: boolean
  allowClear?: boolean
}

export function BaseSelect<T extends string = string>({
  value,
  options,
  onChange,
  placeholder = 'Выберите...',
  disabled,
  allowClear,
}: BaseSelectProps<T>) {
  return (
    <Select
      value={value ?? undefined}
      onValueChange={(val) => onChange(val === '__clear__' ? null : (val as T))}
      disabled={disabled}
    >
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allowClear && <SelectItem value="__clear__">— Очистить —</SelectItem>}
        {options.map((opt) => (
          <SelectItem key={String(opt.value)} value={String(opt.value)}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
