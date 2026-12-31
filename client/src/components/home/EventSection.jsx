import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import EventsCard from '../common/EventsCard.jsx'
import EventCardSkeleton from '../common/EventCardSkeleton.jsx'
import EmptyState from '../common/EmptyState.jsx'

export default function EventSection({
  id,
  title,
  subtitle,
  events = [],
  isLoading = false,
  skeletonCount = 4,
  viewAllLink = '/events',
  emptyTitle = 'No events available',
  emptyDescription = 'Check back soon or try selecting a different city.',
  emptyActionLabel,
  onEmptyAction,
}) {
  return (
    <section id={id} className="scroll-mt-20 py-10 sm:py-12">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-primary-text sm:text-2xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-secondary-text">{subtitle}</p>
          )}
        </div>

        {viewAllLink && (
          <Link
            to={viewAllLink}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            View all
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <EventCardSkeleton key={index} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {events.map((event) => (
            <EventsCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  )
}
