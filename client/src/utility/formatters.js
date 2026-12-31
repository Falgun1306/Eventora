export function formatPrice(price) {
  if (!price || price.isFree || !price.minPricePaise || price.minPricePaise <= 0) {
    return 'Free'
  }

  const minRupees = price.minPricePaise / 100
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: minRupees % 1 === 0 ? 0 : 2,
  }).format(minRupees)

  if (price.maxPricePaise && price.maxPricePaise > price.minPricePaise) {
    return `From ${formatted}`
  }

  return formatted
}

export function formatEventDate(startTime, timezone = 'Asia/Kolkata') {
  if (!startTime) return 'TBA'

  const date = new Date(startTime)
  if (Number.isNaN(date.getTime())) return 'TBA'

  const safeTimezone = timezone || 'Asia/Kolkata'

  try {
    const datePart = new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: safeTimezone,
    }).format(date)

    const timePart = new Intl.DateTimeFormat('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: safeTimezone,
    }).format(date)

    return `${datePart} • ${timePart}`
  } catch {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date)
  }
}

export function formatLocation(event) {
  if (event?.isOnline || !event?.venue) {
    return 'Online'
  }

  const label = [event.venue.name, event.venue.city].filter(Boolean).join(', ')
  return label || 'Venue TBA'
}

export function formatAvailabilityLabel(availability) {
  if (!availability || !availability.totalTickets || availability.totalTickets <= 0) {
    return null
  }

  const { availableTickets } = availability

  if (availableTickets <= 0) {
    return 'Sold out'
  }

  if (availableTickets <= 10) {
    return `Only ${availableTickets} left`
  }

  return null
}