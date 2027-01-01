import { useEffect, useState } from 'react'

export function getInitials(name = 'A') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'A'
  )
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function mapFieldErrors(details) {
  if (!Array.isArray(details)) return {}
  const errors = {}
  for (const issue of details) {
    if (issue?.field && issue?.message && !errors[issue.field]) {
      errors[issue.field] = issue.message
    }
  }
  return errors
}

export function buildDiffPayload(initial, current) {
  const diff = {}
  for (const [key, value] of Object.entries(current)) {
    if (value !== initial[key]) {
      diff[key] = value
    }
  }
  return diff
}

export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
