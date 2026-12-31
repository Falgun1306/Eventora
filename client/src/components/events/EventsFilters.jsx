import { Calendar, Globe, MapPin, Search, SlidersHorizontal, Tag, X } from 'lucide-react'

const FORMAT_OPTIONS = [
  { value: '', label: 'All' },
  { value: 'false', label: 'In-person' },
  { value: 'true', label: 'Online' },
]

export default function EventsFilters({
  filters = {},
  categories = [],
  cities = [],
  isOptionsLoading = false,
  hasActiveFilters = false,
  onFilterChange,
  onClearAll,
}) {
  return (
    <aside className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-5 flex items-center justify-between gap-2 border-b border-border pb-3.5">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-primary-text">Filters</h2>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-primary transition-colors hover:text-primary-hover cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-5">
        {/* Keyword */}
        <div>
          <label
            htmlFor="filter-q"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-secondary-text"
          >
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary-text"
              aria-hidden="true"
            />
            <input
              id="filter-q"
              type="search"
              value={filters.q || ''}
              onChange={(e) => onFilterChange?.('q', e.target.value)}
              placeholder="Event, venue, keyword..."
              className="w-full rounded-lg border border-border bg-background py-2 pr-8 pl-9 text-sm text-primary-text placeholder:text-secondary-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {filters.q && (
              <button
                type="button"
                onClick={() => onFilterChange?.('q', '')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-secondary-text hover:bg-surface-subtle hover:text-primary-text cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Category */}
        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-secondary-text"
          >
            Category
          </label>
          <div className="relative">
            <Tag
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary-text"
              aria-hidden="true"
            />
            <select
              id="filter-category"
              value={filters.category || ''}
              onChange={(e) => onFilterChange?.('category', e.target.value)}
              disabled={isOptionsLoading && categories.length === 0}
              className="w-full rounded-lg border border-border bg-background py-2 pr-8 pl-9 text-sm text-primary-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60 cursor-pointer"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                  {typeof cat.eventCount === 'number' ? ` (${cat.eventCount})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* City */}
        <div>
          <label
            htmlFor="filter-city"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-secondary-text"
          >
            City
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary-text"
              aria-hidden="true"
            />
            <select
              id="filter-city"
              value={filters.city || ''}
              onChange={(e) => onFilterChange?.('city', e.target.value)}
              disabled={isOptionsLoading && cities.length === 0}
              className="w-full rounded-lg border border-border bg-background py-2 pr-8 pl-9 text-sm text-primary-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60 cursor-pointer"
            >
              <option value="">All cities</option>
              {cities.map((item) => (
                <option key={item.city} value={item.city}>
                  {item.city}
                  {typeof item.eventCount === 'number' ? ` (${item.eventCount})` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="filter-date"
              className="text-xs font-semibold uppercase tracking-wide text-secondary-text"
            >
              Date
            </label>
            {filters.date && (
              <button
                type="button"
                onClick={() => onFilterChange?.('date', '')}
                className="text-xs font-medium text-secondary-text hover:text-primary cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary-text"
              aria-hidden="true"
            />
            <input
              id="filter-date"
              type="date"
              value={filters.date || ''}
              onChange={(e) => onFilterChange?.('date', e.target.value)}
              className="w-full rounded-lg border border-border bg-background py-2 pr-3 pl-9 text-sm text-primary-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
            />
          </div>
        </div>

        {/* Format */}
        <div>
          <span className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-secondary-text">
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            Format
          </span>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-background p-1">
            {FORMAT_OPTIONS.map((option) => {
              const isActive = (filters.online || '') === option.value
              return (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => onFilterChange?.('online', option.value)}
                  aria-pressed={isActive}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-primary text-on-primary shadow-xs'
                      : 'text-secondary-text hover:text-primary-text'
                  }`}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </aside>
  )
}
