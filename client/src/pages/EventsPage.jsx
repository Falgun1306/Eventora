import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import EventsFilters from '../components/events/EventsFilters.jsx'
import EventsToolbar from '../components/events/EventsToolbar.jsx'
import ActiveFiltersChips from '../components/events/ActiveFiltersChips.jsx'
import Pagination from '../components/events/Pagination.jsx'
import EventsCard from '../components/common/EventsCard.jsx'
import EventCardSkeleton from '../components/common/EventCardSkeleton.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { useEvents } from '../hooks/useEvents.jsx'
import { useEventFilterOptions } from '../hooks/useEventFilterOptions.jsx'

const VALID_SORTS = new Set(['soonest', 'trending', 'price_asc', 'price_desc'])
const EVENTS_PER_PAGE = 12

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)

  const q = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''
  const city = searchParams.get('city') || ''
  const date = searchParams.get('date') || ''
  const rawOnline = searchParams.get('online') || ''
  const online = rawOnline === 'true' || rawOnline === 'false' ? rawOnline : ''
  const rawSort = searchParams.get('sort') || 'soonest'
  const sort = VALID_SORTS.has(rawSort) ? rawSort : 'soonest'
  const parsedPage = Number.parseInt(searchParams.get('page') || '1', 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const filters = useMemo(
    () => ({ q, category, city, date, online, sort, page, limit: EVENTS_PER_PAGE }),
    [q, category, city, date, online, sort, page],
  )

  const activeFilterCount = [q, category, city, date, online].filter(Boolean).length
  const hasActiveFilters = activeFilterCount > 0

  const { events, meta, isLoading, error, refetch } = useEvents(filters)
  const { categories, cities, isLoading: isOptionsLoading } = useEventFilterOptions()

  function updateParams(updates, { resetPage = true } = {}) {
    const next = new URLSearchParams(searchParams)

    for (const [key, value] of Object.entries(updates)) {
      if (value === undefined || value === null || value === '') {
        next.delete(key)
      } else {
        next.set(key, String(value))
      }
    }

    if (resetPage) {
      next.delete('page')
    }

    setSearchParams(next)
  }

  function handleFilterChange(key, value) {
    updateParams({ [key]: value }, { resetPage: true })
  }

  function handleRemoveFilter(key) {
    updateParams({ [key]: '' }, { resetPage: true })
  }

  function handleClearAll() {
    const next = new URLSearchParams()
    if (sort !== 'soonest') {
      next.set('sort', sort)
    }
    setSearchParams(next)
    setIsMobileFiltersOpen(false)
  }

  function handleSortChange(nextSort) {
    updateParams(
      { sort: nextSort === 'soonest' ? '' : nextSort },
      { resetPage: true },
    )
  }

  function handleNavbarSearch({ q: nextQ, city: nextCity }) {
    updateParams({ q: nextQ, city: nextCity }, { resetPage: true })
  }

  function handlePageChange(nextPage) {
    updateParams({ page: nextPage <= 1 ? '' : nextPage }, { resetPage: false })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeCategoryName = category
    ? categories.find((cat) => cat.slug === category)?.name || category
    : ''

  return (
    <div className="flex min-h-screen flex-col bg-background text-primary-text">
      <Navbar
        cities={cities}
        selectedCity={city}
        onCityChange={(nextCity) => handleFilterChange('city', nextCity)}
        onSearch={handleNavbarSearch}
      />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold tracking-tight text-primary-text sm:text-3xl">
              {activeCategoryName ? `${activeCategoryName} Events` : 'Explore Events'}
            </h1>
            <p className="mt-1.5 text-sm text-secondary-text sm:text-base">
              Browse upcoming concerts, workshops, tech meetups, and live online experiences.
            </p>
          </div>
        </section>

        {/* Body */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
            {/* Desktop Sidebar Filters */}
            <div className="hidden lg:block">
              <div className="sticky top-24">
                <EventsFilters
                  filters={filters}
                  categories={categories}
                  cities={cities}
                  isOptionsLoading={isOptionsLoading}
                  hasActiveFilters={hasActiveFilters}
                  onFilterChange={handleFilterChange}
                  onClearAll={handleClearAll}
                />
              </div>
            </div>

            {/* Mobile Collapsible Filters */}
            {isMobileFiltersOpen && (
              <div className="lg:hidden">
                <EventsFilters
                  filters={filters}
                  categories={categories}
                  cities={cities}
                  isOptionsLoading={isOptionsLoading}
                  hasActiveFilters={hasActiveFilters}
                  onFilterChange={handleFilterChange}
                  onClearAll={handleClearAll}
                />
              </div>
            )}

            {/* Main Results Column */}
            <div className="space-y-5">
              <EventsToolbar
                meta={meta}
                sort={sort}
                isLoading={isLoading}
                activeFilterCount={activeFilterCount}
                onSortChange={handleSortChange}
                onToggleMobileFilters={() => setIsMobileFiltersOpen((prev) => !prev)}
              />

              <ActiveFiltersChips
                filters={filters}
                categories={categories}
                onRemoveFilter={handleRemoveFilter}
                onClearAll={handleClearAll}
              />

              {error && (
                <ErrorState
                  title="Unable to load events"
                  message={error}
                  onRetry={refetch}
                />
              )}

              {isLoading ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <EventCardSkeleton key={index} />
                  ))}
                </div>
              ) : !error && events.length === 0 ? (
                <EmptyState
                  title="No events match your filters"
                  description="Try adjusting your search keywords, changing the date, or clearing some filters."
                  actionLabel={hasActiveFilters ? 'Clear all filters' : undefined}
                  onAction={hasActiveFilters ? handleClearAll : undefined}
                />
              ) : (
                !error && (
                  <>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                      {events.map((event) => (
                        <EventsCard key={event.id} event={event} />
                      ))}
                    </div>

                    <Pagination
                      page={meta.page}
                      totalPages={meta.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </>
                )
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
