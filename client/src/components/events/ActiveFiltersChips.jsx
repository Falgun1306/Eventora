import { X } from 'lucide-react'

export default function ActiveFiltersChips({
  filters = {},
  categories = [],
  onRemoveFilter,
  onClearAll,
}) {
  const chips = []

  if (filters.q) {
    chips.push({ key: 'q', label: `Search: "${filters.q}"` })
  }

  if (filters.category) {
    const matched = categories.find((cat) => cat.slug === filters.category)
    chips.push({
      key: 'category',
      label: `Category: ${matched?.name || filters.category}`,
    })
  }

  if (filters.city) {
    chips.push({ key: 'city', label: `City: ${filters.city}` })
  }

  if (filters.date) {
    chips.push({ key: 'date', label: `Date: ${filters.date}` })
  }

  if (filters.online === 'true') {
    chips.push({ key: 'online', label: 'Online only' })
  } else if (filters.online === 'false') {
    chips.push({ key: 'online', label: 'In-person only' })
  }

  if (chips.length === 0) {
    return null
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onRemoveFilter?.(chip.key)}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary-border bg-primary-subtle px-3 py-1 text-xs font-medium text-on-primary-subtle transition-colors hover:bg-primary-border/40 cursor-pointer"
        >
          <span>{chip.label}</span>
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        className="px-2 py-1 text-xs font-semibold text-secondary-text transition-colors hover:text-primary cursor-pointer"
      >
        Clear all
      </button>
    </div>
  )
}
