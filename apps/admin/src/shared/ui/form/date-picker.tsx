'use client'

import { useState } from 'react'
import { format, parse, isValid } from 'date-fns'
import { ru } from 'date-fns/locale'
import { CalendarIcon, X } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/shadcn/button'
import { Calendar } from '@/shared/ui/shadcn/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/shadcn/popover'

interface DatePickerProps {
  value: string | null
  onChange: (value: string | null) => void
  placeholder?: string
  disabled?: boolean
}

export function DatePicker({ value, onChange, placeholder = 'Выберите дату', disabled }: DatePickerProps) {
  const [open, setOpen] = useState(false)

  const dateValue = value ? parse(value.slice(0, 10), 'yyyy-MM-dd', new Date()) : undefined
  const isValidDate = dateValue && isValid(dateValue)

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(format(date, 'yyyy-MM-dd'))
    }
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            'w-full justify-start text-left font-normal h-9',
            !isValidDate && 'text-muted-foreground',
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {isValidDate ? format(dateValue, 'd MMM yyyy', { locale: ru }) : placeholder}
          {isValidDate && (
            <X
              className="ml-auto h-3 w-3 text-muted-foreground hover:text-foreground"
              onClick={(e) => { e.stopPropagation(); onChange(null) }}
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 pointer-events-auto" align="start" onOpenAutoFocus={(e) => e.preventDefault()}>
        <Calendar
          mode="single"
          selected={isValidDate ? dateValue : undefined}
          onSelect={handleSelect}
          locale={ru}
        />
      </PopoverContent>
    </Popover>
  )
}
