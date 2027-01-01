import { BadgeCheck, Calendar, Check, ExternalLink, Globe, MapPin } from 'lucide-react'

function formatFullDateTime(iso, timezone = 'Asia/Kolkata') {
  if (!iso) return 'TBA'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'TBA'
  const safeTz = timezone || 'Asia/Kolkata'

  try {
    const datePart = new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: safeTz,
    }).format(date)

    const timePart = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: safeTz,
    }).format(date)

    return `${datePart} · ${timePart}`
  } catch {
    return date.toLocaleString('en-IN')
  }
}

function formatDuration(startIso, endIso) {
  if (!startIso || !endIso) return ''
  const diffMs = new Date(endIso).getTime() - new Date(startIso).getTime()
  if (!Number.isFinite(diffMs) || diffMs <= 0) return ''

  const totalMinutes = Math.round(diffMs / 60000)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours > 0 && minutes > 0) return `(${hours} hr ${minutes} min)`
  if (hours > 0) return `(${hours} ${hours === 1 ? 'hr' : 'hrs'})`
  return `(${minutes} min)`
}

function formatTimezoneLabel(timezone) {
  if (!timezone) return 'Asia/Kolkata (IST, UTC+05:30)'
  if (timezone === 'Asia/Kolkata') return 'Asia/Kolkata (IST, UTC+05:30)'
  return timezone
}

function getInitials(name = 'S') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export default function EventInfoSections({ event }) {
  const paragraphs = (event.description || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  const durationText = formatDuration(event.startTime, event.endTime)
  const venue = event.venue

  const cityStatePostal = [
    venue?.city,
    [venue?.state, venue?.postalCode].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(', ')

  const mapsQuery = venue
    ? [venue.name, venue.addressLine, venue.city, venue.state, venue.postalCode, venue.country]
        .filter(Boolean)
        .join(', ')
    : ''
  const mapsUrl = mapsQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`
    : null

  return (
    <div className="space-y-5">
      {/* About & Highlights */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <h2 className="text-lg font-bold text-primary-text">About this event</h2>

        <div className="mt-3 space-y-3 text-sm leading-relaxed text-secondary-text">
          {paragraphs.length > 0 ? (
            paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <p>Details for this event will be updated soon.</p>
          )}
        </div>

        {event.highlights?.length > 0 && (
          <div className="mt-6 border-t border-border pt-5">
            <h3 className="text-sm font-semibold text-primary-text">Event highlights</h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {event.highlights.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm text-secondary-text"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Date & Time */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-bold text-primary-text">Date &amp; time</h2>
        </div>

        <dl className="mt-5 space-y-3.5 text-sm">
          <div>
            <dt className="text-xs font-medium text-secondary-text">Starts</dt>
            <dd className="mt-0.5 font-semibold text-primary-text">
              {formatFullDateTime(event.startTime, event.timezone)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-secondary-text">Ends</dt>
            <dd className="mt-0.5 font-semibold text-primary-text">
              {formatFullDateTime(event.endTime, event.timezone)}{' '}
              {durationText && (
                <span className="font-normal text-secondary-text">{durationText}</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-secondary-text">Timezone</dt>
            <dd className="mt-0.5 font-mono text-xs font-medium text-primary-text">
              {formatTimezoneLabel(event.timezone)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Location & Venue */}
      <div className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
            {event.isOnline ? (
              <Globe className="h-5 w-5" aria-hidden="true" />
            ) : (
              <MapPin className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <h2 className="text-lg font-bold text-primary-text">Location &amp; venue</h2>
        </div>

        <div className="mt-4 text-sm">
          {event.isOnline || !venue ? (
            <>
              <p className="font-semibold text-primary-text">Online Event</p>
              <p className="mt-1 text-secondary-text">
                Join from anywhere. The live stream link will be shared with registered attendees
                before the event starts.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-primary-text">{venue.name}</p>
              <div className="mt-1 space-y-0.5 text-secondary-text">
                {venue.addressLine && <p>{venue.addressLine}</p>}
                {cityStatePostal && <p>{cityStatePostal}</p>}
                {venue.country && <p>{venue.country}</p>}
              </div>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover hover:underline"
                >
                  Open in Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </>
          )}
        </div>
      </div>

      {/* Speakers */}
      {event.speakers?.length > 0 && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="text-lg font-bold text-primary-text">Speakers</h2>
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {event.speakers.map((speaker) => {
              const subtitle = [speaker.title, speaker.company].filter(Boolean).join(', ')
              return (
                <div
                  key={speaker.id}
                  className="flex items-start gap-3.5 rounded-xl border border-border bg-background/60 p-3.5"
                >
                  {speaker.avatarUrl ? (
                    <img
                      src={speaker.avatarUrl}
                      alt={speaker.name}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-sm font-bold text-primary">
                      {getInitials(speaker.name)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary-text">
                      {speaker.name}
                    </p>
                    {subtitle && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-secondary-text">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Organizer (compact info card using organizer_profiles join) */}
      {event.organizer && (
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="text-sm font-semibold text-secondary-text">Hosted by</h2>
          <div className="mt-3 flex items-center gap-3.5">
            {event.organizer.logoUrl || event.organizer.avatarUrl ? (
              <img
                src={event.organizer.logoUrl || event.organizer.avatarUrl}
                alt={event.organizer.organizationName || event.organizer.name}
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-sm font-bold text-primary">
                {getInitials(event.organizer.organizationName || event.organizer.name)}
              </div>
            )}
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-bold text-primary-text">
                <span className="truncate">
                  {event.organizer.organizationName || event.organizer.name}
                </span>
                {event.organizer.isVerified && (
                  <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verified organizer" />
                )}
              </p>
              {event.organizer.bio && (
                <p className="mt-0.5 line-clamp-2 text-xs text-secondary-text">
                  {event.organizer.bio}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
