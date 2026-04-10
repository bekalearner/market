'use client'

import { Input } from '@/shared/ui/shadcn/input'

type BaseInputNumberProps = {
  value: number | null
  onChange: (value: number | null) => void
  placeholder?: string
  disabled?: boolean
  min?: number
  step?: number
}

export function BaseInputNumber({
  value,
  onChange,
  placeholder,
  disabled,
  min,
  step,
}: BaseInputNumberProps) {
  return (
    <Input
      type="number"
      value={value ?? ''}
      onChange={(e) => {
        const raw = e.target.value
        onChange(raw === '' ? null : Number(raw))
      }}
      placeholder={placeholder}
      disabled={disabled}
      min={min}
      step={step}
    />
  )
}
