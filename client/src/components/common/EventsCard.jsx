import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Calendar, Globe, MapPin, Sparkles } from 'lucide-react'
import {
  formatAvailabilityLabel,
  formatEventDate,
  formatLocation,
  formatPrice,
} from '../../utility/formatters.js'

export default function EventsCard({ event }) {
  const [imageFailed, setImageFailed] = useState(false)

  if (!event) return null

  const formattedDate = formatEventDate(event.startTime, event.timezone)
  const formattedLocation = formatLocation(event)
  const formattedPrice = formatPrice(event.pricing)
  const availabilityLabel = formatAvailabilityLabel(event.availability)
  const isSoldOut = availabilityLabel === 'Sold out'
  const showBanner = Boolean(event.bannerUrl) && !imageFailed

  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-border hover:shadow-md"
    >
      {/* Banner */}
      <div className="relative aspect-16/10 w-full overflow-hidden bg-surface-subtle">
        {showBanner ? (
          <img
            src={event.bannerUrl}
            alt={event.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary-subtle to-primary-border/40 text-primary">
            <Calendar className="h-10 w-10 opacity-70" aria-hidden="true" />
          </div>
        )}

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {event.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-on-primary shadow-sm">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Featured
            </span>
          )}
          {event.isOnline && (
            <span className="inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-medium text-primary-text shadow-sm backdrop-blur-xs">
              <Globe className="h-3 w-3 text-primary" aria-hidden="true" />
              Online
            </span>
          )}
        </div>

        {/* Top-right availability badge */}
        {availabilityLabel && (
          <span
            className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${isSoldOut
                ? 'bg-error text-on-error'
                : 'bg-warning-subtle text-on-warning-subtle'
              }`}
          >
            {availabilityLabel}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        {event.category?.name && (
          <span className="inline-flex w-fit items-center rounded-full bg-primary-subtle px-2.5 py-0.5 text-xs font-medium text-on-primary-subtle">
            {event.category.name}
          </span>
        )}

        <h3 className="mt-2.5 line-clamp-2 text-base font-semibold leading-snug text-primary-text transition-colors group-hover:text-primary">
          {event.title}
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-secondary-text">
          <p className="flex items-center gap-2 truncate">
            <Calendar className="h-4 w-4 shrink-0 text-secondary-text" aria-hidden="true" />
            <span className="truncate">{formattedDate}</span>
          </p>

          <p className="flex items-center gap-2 truncate">
            {event.isOnline ? (
              <Globe className="h-4 w-4 shrink-0 text-secondary-text" aria-hidden="true" />
            ) : (
              <MapPin className="h-4 w-4 shrink-0 text-secondary-text" aria-hidden="true" />
            )}
            <span className="truncate">{formattedLocation}</span>
          </p>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-border pt-3">
            <span
              className={`text-sm font-semibold ${formattedPrice === 'Free' ? 'text-success' : 'text-primary-text'
                }`}
            >
              {formattedPrice}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-transform group-hover:translate-x-0.5">
              View details
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
