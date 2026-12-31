import { MapPin } from 'lucide-react'

export default function CityFilterBar({
  cities = [],
  selectedCity = '',
  onCityChange,
  isLoading = false,
}) {
  if (!isLoading && cities.length === 0) {
    return null
  }

  return (
    <section aria-label="Filter events by city" className="border-y border-border bg-surface py-4">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-secondary-text">
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Explore by city:</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => onCityChange?.('')}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              !selectedCity
                ? 'bg-primary text-on-primary'
                : 'border border-border bg-background text-primary-text hover:border-primary-border hover:text-primary'
            }`}
          >
            All cities
          </button>

          {isLoading && cities.length === 0
            ? Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  aria-hidden="true"
                  className="h-8 w-24 shrink-0 rounded-full bg-surface-subtle animate-pulse"
                />
              ))
            : cities.map((item) => {
                const isActive =
                  selectedCity.toLowerCase() === item.city.toLowerCase()

                return (
                  <button
                    key={item.city}
                    type="button"
                    onClick={() => onCityChange?.(item.city)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-primary text-on-primary'
                        : 'border border-border bg-background text-primary-text hover:border-primary-border hover:text-primary'
                    }`}
                  >
                    <span>{item.city}</span>
                    {typeof item.eventCount === 'number' && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-xs ${
                          isActive
                            ? 'bg-on-primary/20 text-on-primary'
                            : 'bg-surface-subtle text-secondary-text'
                        }`}
                      >
                        {item.eventCount}
                      </span>
                    )}
                  </button>
                )
              })}
        </div>
      </div>
    </section>
  )
}
