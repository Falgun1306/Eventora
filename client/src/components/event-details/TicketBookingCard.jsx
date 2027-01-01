import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Info, Loader2, Minus, Plus } from 'lucide-react'
import { createBooking } from '../../api/booking.api.js'
import { useAuth } from '../../hooks/useAuth.jsx'

function formatINR(paise) {
  if (!paise || paise <= 0) return 'Free'
  const rupees = paise / 100
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees)
}

function formatSaleEndDate(iso, timezone = 'Asia/Kolkata') {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      timeZone: timezone || 'Asia/Kolkata',
    }).format(date)
  } catch {
    return ''
  }
}

export default function TicketBookingCard({ event, onBookingSuccess }) {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = user?.role === 'ADMIN'

  const ticketTypes = useMemo(() => event.ticketTypes || [], [event.ticketTypes])
  const isCompleted = event.status === 'COMPLETED'
  const [renderedAt] = useState(() => Date.now())
  const [quantities, setQuantities] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  const totalCapacity = event.availability?.totalTickets || event.capacity || 0
  const totalAvailable = event.availability?.availableTickets ?? 0
  const totalSold = event.availability?.soldTickets ?? Math.max(totalCapacity - totalAvailable, 0)
  const progressPct = totalCapacity > 0 ? Math.min(100, Math.round((totalSold / totalCapacity) * 100)) : 0
  const isEventSoldOut = totalCapacity > 0 && totalAvailable <= 0

  const summary = useMemo(() => {
    let selectedCount = 0
    let totalPaise = 0

    for (const ticket of ticketTypes) {
      const qty = quantities[ticket.id] || 0
      selectedCount += qty
      totalPaise += qty * (ticket.pricePaise || 0)
    }

    return { selectedCount, totalPaise }
  }, [ticketTypes, quantities])

  function updateQuantity(ticket, delta) {
    const maxAllowed = Math.min(20, ticket.availableQuantity || 0)
    setBookingError('')
    setConfirmedBooking(null)
    setQuantities((prev) => {
      const current = prev[ticket.id] || 0
      const next = Math.max(0, Math.min(maxAllowed, current + delta))
      return { ...prev, [ticket.id]: next }
    })
  }

  async function handleBookNow() {
    if (isAdmin) return

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }

    const items = ticketTypes
      .map((ticket) => ({
        ticketTypeId: ticket.id,
        quantity: quantities[ticket.id] || 0,
      }))
      .filter((item) => item.quantity > 0)

    if (items.length === 0) {
      setBookingError('Please select at least one ticket to continue.')
      return
    }

    setIsSubmitting(true)
    setBookingError('')
    try {
      const booking = await createBooking({ eventId: event.id, items })
      setConfirmedBooking(booking)
      setQuantities({})
      await onBookingSuccess?.(booking)
    } catch (err) {
      setBookingError(err?.message || 'Unable to complete booking. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-primary-text">Tickets</h2>

        {isCompleted ? (
          <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-semibold text-secondary-text">
            Event ended
          </span>
        ) : isEventSoldOut ? (
          <span className="rounded-full bg-error-subtle px-2.5 py-0.5 text-xs font-semibold text-on-error-subtle">
            Sold out
          </span>
        ) : (
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              totalAvailable <= 10
                ? 'bg-warning-subtle text-on-warning-subtle'
                : 'bg-success-subtle text-on-success-subtle'
            }`}
          >
            {totalAvailable} of {totalCapacity} left
          </span>
        )}
      </div>

      {/* Capacity bar */}
      <div className="mt-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-secondary-text">
          {totalSold.toLocaleString()} booked · {totalCapacity.toLocaleString()} total capacity
        </p>
      </div>

      {/* Admin read-only notice */}
      {isAdmin && (
        <div
          role="note"
          className="mt-4 flex items-start gap-2 rounded-xl border border-primary-border bg-primary-subtle px-3.5 py-2.5 text-xs font-medium text-on-primary-subtle"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Admin accounts can view ticket availability but cannot book tickets.</span>
        </div>
      )}

      {/* Booking confirmation */}
      {confirmedBooking && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-success/20 bg-success-subtle p-4 text-sm text-on-success-subtle"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            <div>
              <p className="font-semibold">Booking confirmed!</p>
              <p className="mt-1 text-xs">
                Reference:{' '}
                <span className="font-mono font-semibold">
                  {confirmedBooking.bookingReference || confirmedBooking.id}
                </span>
              </p>
              {confirmedBooking.totalAmountPaise !== undefined && (
                <p className="mt-0.5 text-xs">
                  Total: <strong>{formatINR(confirmedBooking.totalAmountPaise)}</strong>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Error banner */}
      {bookingError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-error/20 bg-error-subtle px-3.5 py-2.5 text-xs font-medium text-on-error-subtle"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-error" aria-hidden="true" />
          <span>{bookingError}</span>
        </div>
      )}

      {/* Ticket types */}
      <div className="mt-5 space-y-3">
        {ticketTypes.length === 0 && (
          <p className="rounded-xl border border-border bg-background p-4 text-center text-sm text-secondary-text">
            Tickets are not available yet.
          </p>
        )}

        {ticketTypes.map((ticket) => {
          const qty = quantities[ticket.id] || 0
          const saleEnded = ticket.saleEnd && new Date(ticket.saleEnd).getTime() <= renderedAt
          const disabled = isCompleted || ticket.isSoldOut || saleEnded
          const maxQty = Math.min(20, ticket.availableQuantity || 0)
          const saleEndLabel = formatSaleEndDate(ticket.saleEnd, event.timezone)

          return (
            <div
              key={ticket.id}
              className={`rounded-xl border p-4 transition-colors ${
                qty > 0
                  ? 'border-primary-border bg-primary-subtle/25'
                  : disabled
                    ? 'border-border bg-surface-subtle/50 opacity-75'
                    : 'border-border bg-surface'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-primary-text">{ticket.name}</span>

                    {ticket.isSoldOut || saleEnded ? (
                      <span className="rounded-full bg-error-subtle px-2 py-0.5 text-[11px] font-semibold text-on-error-subtle">
                        {ticket.isSoldOut ? 'Sold out' : 'Sales ended'}
                      </span>
                    ) : ticket.availableQuantity <= 10 ? (
                      <span className="rounded-full bg-warning-subtle px-2 py-0.5 text-[11px] font-semibold text-on-warning-subtle">
                        Only {ticket.availableQuantity} left
                      </span>
                    ) : (
                      <span className="rounded-full bg-success-subtle px-2 py-0.5 text-[11px] font-semibold text-on-success-subtle">
                        {ticket.availableQuantity} left
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-secondary-text">
                    {[
                      ticket.description,
                      saleEnded
                        ? 'Sales ended'
                        : saleEndLabel
                          ? `Sales end ${saleEndLabel}`
                          : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <span
                  className={`shrink-0 text-sm font-bold ${
                    ticket.isFree ? 'text-success' : 'text-primary-text'
                  }`}
                >
                  {formatINR(ticket.pricePaise)}
                </span>
              </div>

              {!isAdmin && (
                <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
                  <span className="text-xs font-medium text-secondary-text">Quantity</span>

                  <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-1 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(ticket, -1)}
                      disabled={disabled || qty <= 0}
                      aria-label={`Decrease ${ticket.name} quantity`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-primary-text transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[20px] text-center text-sm font-semibold text-primary-text">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(ticket, 1)}
                      disabled={disabled || qty >= maxQty}
                      aria-label={`Increase ${ticket.name} quantity`}
                      className="flex h-7 w-7 items-center justify-center rounded-md text-primary-text transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Totals & CTA (hidden for admins) */}
      {!isAdmin && (
        <div className="mt-5 border-t border-border pt-4">
          <div className="flex items-center justify-between text-xs text-secondary-text">
            <span>Selected tickets</span>
            <span className="font-semibold text-primary-text">
              {summary.selectedCount} {summary.selectedCount === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-primary-text">Total</span>
            <span className="text-xl font-bold text-primary-text">
              {summary.selectedCount === 0 ? '₹0' : formatINR(summary.totalPaise)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleBookNow}
            disabled={isCompleted || isEventSoldOut || summary.selectedCount === 0 || isSubmitting}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Processing...
              </>
            ) : isCompleted ? (
              'Event Ended'
            ) : isEventSoldOut ? (
              'Sold Out'
            ) : (
              'Book Now'
            )}
          </button>

          {!isAuthenticated && !isCompleted && !isEventSoldOut && (
            <p className="mt-3 text-center text-xs leading-relaxed text-secondary-text">
              Signed out? You will be asked to sign in and returned right back here to complete
              checkout.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
