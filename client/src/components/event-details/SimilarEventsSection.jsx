import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import EventsCard from '../common/EventsCard.jsx'

export default function SimilarEventsSection({ category, events = [] }) {
  const visibleEvents = events.slice(0, 3)
  if (visibleEvents.length === 0) return null

  return (
    <section className="mt-12 border-t border-border pt-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-primary-text sm:text-2xl">
          Similar events{category?.name ? ` in ${category.name}` : ''}
        </h2>

        {category?.slug && (
          <Link
            to={`/events?category=${category.slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
          >
            View all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleEvents.map((item) => (
          <EventsCard key={item.id} event={item} />
        ))}
      </div>
    </section>
  )
}
