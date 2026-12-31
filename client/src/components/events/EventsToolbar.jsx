import { ArrowUpDown, SlidersHorizontal } from 'lucide-react'

const SORT_OPTIONS = [
  { value: 'soonest', label: 'Soonest' },
  { value: 'trending', label: 'Trending' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
]

export default function EventsToolbar({
  meta,
  sort = 'soonest',
  isLoading = false,
  activeFilterCount = 0,
  onSortChange,
  onToggleMobileFilters,
}) {
  const page = meta?.page ?? 1
  const limit = meta?.limit ?? 12
  const total = meta?.total ?? 0

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1
  const endItem = Math.min(page * limit, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
      <p className="text-sm text-secondary-text">
        {isLoading ? (
          'Loading events...'
        ) : total === 0 ? (
          'No events found'
        ) : (
          <>
            Showing{' '}
            <span className="font-semibold text-primary-text">
              {startItem}–{endItem}
            </span>{' '}
            of <span className="font-semibold text-primary-text">{total}</span>{' '}
            {total === 1 ? 'event' : 'events'}
          </>
        )}
      </p>

      <div className="flex items-center gap-2">
        {onToggleMobileFilters && (
          <button
            type="button"
            onClick={onToggleMobileFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-primary-text transition-colors hover:bg-surface-subtle lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4 text-secondary-text" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-on-primary">
                {activeFilterCount}
              </span>
            )}
          </button>
        )}

        <div className="relative flex items-center">
          <ArrowUpDown
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary-text"
            aria-hidden="true"
          />
          <select
            value={sort}
            onChange={(e) => onSortChange?.(e.target.value)}
            aria-label="Sort events"
            className="rounded-lg border border-border bg-background py-2 pr-8 pl-9 text-sm font-medium text-primary-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
