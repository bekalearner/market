'use client'

import { useState, useEffect, useMemo } from 'react'

export function useSearch(delay = 300) {
  const [value, setValue] = useState('')
  const [debouncedValue, setDebouncedValue] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return useMemo(() => ({ value, debouncedValue, setValue }), [value, debouncedValue])
}
