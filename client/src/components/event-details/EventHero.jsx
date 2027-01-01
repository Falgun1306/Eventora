import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bookmark,
  Calendar,
  Check,
  ChevronRight,
  Globe,
  Loader2,
  MapPin,
  Share2,
  Sparkles,
} from 'lucide-react'
import { formatPrice } from '../../utility/formatters.js'

function formatShortDate(iso, timezone = 'Asia/Kolkata') {
  if (!iso) return 'TBA'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'TBA'
  try {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: timezone || 'Asia/Kolkata',
    }).format(date)
  } catch {
    return date.toLocaleDateString('en-IN')
  }
}

function getHeroStatusPill(event) {
  if (event.status === 'COMPLETED') {
    return { label: 'Completed', className: 'border-border bg-surface-subtle text-secondary-text' }
  }
  if (event.availability?.totalTickets > 0 && event.availability?.availableTickets <= 0) {
    return { label: 'Sold out', className: 'border-error/20 bg-error-subtle text-on-error-subtle' }
  }
  if (event.isOnline) {
    return {
      label: 'Online event',
      className: 'border-primary-border bg-primary-subtle text-on-primary-subtle',
    }
  }
  if (event.pricing?.isFree) {
    return {
      label: 'Free event',
      className: 'border-success/20 bg-success-subtle text-on-success-subtle',
    }
  }
  return {
    label: 'Paid event',
    className: 'border-primary-border bg-primary-subtle text-on-primary-subtle',
  }
}

export default function EventHero({
  event,
  isSaved,
  isTogglingSave,
  onToggleSave,
  showSaveButton = true,
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const [copied, setCopied] = useState(false)

  const showBanner = Boolean(event.bannerUrl) && !imageFailed
  const statusPill = getHeroStatusPill(event)
  const locationText = event.isOnline
    ? 'Online'
    : [event.venue?.name, event.venue?.city].filter(Boolean).join(', ') || 'Venue TBA'

  async function handleShare() {
    const shareUrl = window.location.href
    if (navigator.share) {
      try {
        await navigator.share({ title: event.title, url: shareUrl })
        return
      } catch {
        // Fallback to clipboard copy if user cancels or share fails
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="space-y-5">
      {/* Breadcrumb & status indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
          <Link to="/" className="text-secondary-text transition-colors hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-secondary-text" aria-hidden="true" />
          <Link
            to="/events"
            className="whitespace-nowrap text-secondary-text transition-colors hover:text-primary"
          >
            Explore Events
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-secondary-text" aria-hidden="true" />
          <span className="truncate font-semibold text-primary-text">{event.title}</span>
        </nav>

        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusPill.className}`}
        >
          {statusPill.label}
        </span>
      </div>

      {/* Banner */}
      <div className="relative aspect-16/9 max-h-[430px] w-full overflow-hidden rounded-2xl border border-border bg-surface-subtle sm:aspect-21/9">
        {showBanner ? (
          <img
            src={event.bannerUrl}
            alt={event.title}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary-subtle to-primary-border/40 text-primary">
            <Calendar className="h-14 w-14 opacity-70" aria-hidden="true" />
          </div>
        )}
      </div>

      {/* Badges, Title, Share/Save */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {event.category?.name && (
              <Link
                to={`/events?category=${event.category.slug}`}
                className="inline-flex items-center rounded-md bg-primary-subtle px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-on-primary-subtle transition-colors hover:bg-primary-border/40"
              >
                {event.category.name}
              </Link>
            )}

            {event.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-md bg-warning-subtle px-2.5 py-1 text-xs font-medium text-on-warning-subtle">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Featured
              </span>
            )}

            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-primary-text">
              {event.isOnline ? (
                <>
                  <Globe className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Online
                </>
              ) : (
                <>
                  <MapPin className="h-3.5 w-3.5 text-secondary-text" aria-hidden="true" />
                  In-person
                </>
              )}
            </span>

            {event.status === 'COMPLETED' && (
              <span className="inline-flex items-center rounded-md bg-surface-subtle px-2.5 py-1 text-xs font-medium text-secondary-text">
                Event ended
              </span>
            )}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-primary-text sm:text-3xl lg:text-[34px] lg:leading-tight">
            {event.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-secondary-text">
            <span
              className={`font-semibold ${
                event.pricing?.isFree ? 'text-success' : 'text-primary-text'
              }`}
            >
              {formatPrice(event.pricing)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatShortDate(event.startTime, event.timezone)}</span>
            <span aria-hidden="true">·</span>
            <span>{locationText}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-primary-text transition-colors hover:bg-surface-subtle cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-secondary-text" aria-hidden="true" />
                Share
              </>
            )}
          </button>

          {showSaveButton && (
            <button
              type="button"
              onClick={onToggleSave}
              disabled={isTogglingSave}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer ${
                isSaved
                  ? 'border-primary-border bg-primary-subtle text-on-primary-subtle'
                  : 'border-border bg-surface text-primary-text hover:bg-surface-subtle'
              }`}
            >
              {isTogglingSave ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Bookmark
                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-primary text-primary' : 'text-secondary-text'}`}
                  aria-hidden="true"
                />
              )}
              {isSaved ? 'Saved' : 'Save'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
