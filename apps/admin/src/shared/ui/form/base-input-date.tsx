'use client'

import { Input } from '@/shared/ui/shadcn/input'

type BaseInputDateProps = {
  value: string | null
  onChange: (value: string | null) => void
  disabled?: boolean
  min?: string
  max?: string
}

export function BaseInputDate({ value, onChange, disabled, min, max }: BaseInputDateProps) {
  return (
    <Input
      type="datetime-local"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value || null)}
      disabled={disabled}
      min={min}
      max={max}
    />
  )
}
