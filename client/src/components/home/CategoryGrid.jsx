import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Laptop,
  Mic,
  Music,
  Palette,
  Tag,
  Trophy,
  Utensils,
} from 'lucide-react'

function getCategoryIcon(slug = '') {
  const key = slug.toLowerCase()
  if (key.includes('music') || key.includes('concert')) return Music
  if (key.includes('tech') || key.includes('workshop') || key.includes('code')) return Laptop
  if (key.includes('food') || key.includes('drink') || key.includes('culinary')) return Utensils
  if (key.includes('sport') || key.includes('fitness')) return Trophy
  if (key.includes('art') || key.includes('design') || key.includes('culture')) return Palette
  if (key.includes('business') || key.includes('network') || key.includes('conference')) return Briefcase
  if (key.includes('comedy') || key.includes('standup') || key.includes('talk')) return Mic
  if (key.includes('health') || key.includes('wellness')) return HeartHandshake
  return Tag
}

export default function CategoryGrid({ categories = [], isLoading = false }) {
  const scrollRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 1)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }, [])

  useEffect(() => {
    updateScrollState()
    window.addEventListener('resize', updateScrollState)
    return () => window.removeEventListener('resize', updateScrollState)
  }, [categories, isLoading, updateScrollState])

  function handleSlide(direction) {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: direction * 260, behavior: 'smooth' })
  }

  if (!isLoading && categories.length === 0) {
    return null
  }

  const showArrows = canScrollLeft || canScrollRight

  return (
    <section aria-labelledby="categories-heading" className="py-6 sm:py-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2
          id="categories-heading"
          className="text-lg font-semibold tracking-tight text-primary-text sm:text-xl"
        >
          Browse by category
        </h2>

        <Link
          to="/events"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
        >
          View all
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {isLoading && categories.length === 0 ? (
        <div className="flex items-center gap-2 overflow-hidden">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="h-10 w-32 shrink-0 rounded-full bg-surface-subtle animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          {showArrows && (
            <button
              type="button"
              onClick={() => handleSlide(-1)}
              disabled={!canScrollLeft}
              aria-label="Scroll categories left"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-primary-text shadow-xs transition-colors hover:border-primary-border hover:text-primary disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <div
            ref={scrollRef}
            onScroll={updateScrollState}
            className="flex flex-1 items-center gap-2 overflow-x-auto scroll-smooth scrollbar-none [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category) => {
              const Icon = getCategoryIcon(category.slug)
              const count = category.eventCount ?? 0

              return (
                <Link
                  key={category.id}
                  to={`/events?category=${encodeURIComponent(category.slug)}`}
                  className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface py-1.5 pr-3 pl-1.5 transition-all duration-200 hover:border-primary-border hover:shadow-xs"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-subtle text-primary transition-colors group-hover:bg-primary group-hover:text-on-primary">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="whitespace-nowrap text-sm font-medium text-primary-text group-hover:text-primary">
                    {category.name}
                  </span>
                  <span className="rounded-full bg-surface-subtle px-1.5 py-0.5 text-[11px] font-medium text-secondary-text">
                    {count}
                  </span>
                </Link>
              )
            })}
          </div>

          {showArrows && (
            <button
              type="button"
              onClick={() => handleSlide(1)}
              disabled={!canScrollRight}
              aria-label="Scroll categories right"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-primary-text shadow-xs transition-colors hover:border-primary-border hover:text-primary disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </section>
  )
}
