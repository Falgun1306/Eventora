import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import {
  getEventBySlug,
  getEventSaveStatus,
  saveEvent,
  unsaveEvent,
} from '../api/event.api.js'
import EventHero from '../components/event-details/EventHero.jsx'
import EventInfoSections from '../components/event-details/EventInfoSections.jsx'
import EventScheduleCard from '../components/event-details/EventScheduleCard.jsx'
import SimilarEventsSection from '../components/event-details/SimilarEventsSection.jsx'
import TicketBookingCard from '../components/event-details/TicketBookingCard.jsx'
import Footer from '../components/layout/Footer.jsx'
import Navbar from '../components/layout/Navbar.jsx'
import { useAuth } from '../hooks/useAuth.jsx'

function EventDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="h-5 w-64 animate-pulse rounded bg-surface-subtle" />
      <div className="mt-5 aspect-16/9 max-h-[430px] w-full animate-pulse rounded-2xl bg-surface-subtle sm:aspect-21/9" />
      <div className="mt-6 h-8 w-3/4 animate-pulse rounded bg-surface-subtle" />
      <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-surface-subtle" />

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="h-56 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-44 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-40 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <div className="h-96 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-52 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
      </div>
    </div>
  )
}

export default function EventDetailsPage() {
  const { slug } = useParams()
  const { user, isAuthenticated } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const navigate = useNavigate()
  const location = useLocation()

  const [eventData, setEventData] = useState(null)
  const [relatedEvents, setRelatedEvents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isSaved, setIsSaved] = useState(false)
  const [isTogglingSave, setIsTogglingSave] = useState(false)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  useEffect(() => {
    const controller = new AbortController()

    async function loadEvent() {
      try {
        const result = await getEventBySlug(slug, { signal: controller.signal })
        if (controller.signal.aborted) return
        setEventData(result?.event ?? null)
        setRelatedEvents(result?.relatedEvents ?? [])
        setError(null)
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return
        setEventData(null)
        setRelatedEvents([])
        setError({
          status: err?.status ?? null,
          message: err?.message || 'Unable to load event details.',
        })
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadEvent()
    return () => controller.abort()
  }, [slug, reloadTick])

  useEffect(() => {
    if (!isAuthenticated || isAdmin || !eventData?.id) return undefined
    const controller = new AbortController()

    async function loadSavedStatus() {
      try {
        const result = await getEventSaveStatus(eventData.id, { signal: controller.signal })
        if (!controller.signal.aborted) {
          setIsSaved(Boolean(result?.isSaved))
        }
      } catch {
        // Non-blocking: ignore save-status fetch error
      }
    }

    loadSavedStatus()
    return () => controller.abort()
  }, [isAuthenticated, isAdmin, eventData?.id])

  async function handleToggleSave() {
    if (isAdmin) return
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    if (!eventData?.id || isTogglingSave) return

    setIsTogglingSave(true)
    try {
      const result = isSaved
        ? await unsaveEvent(eventData.id)
        : await saveEvent(eventData.id)
      setIsSaved(Boolean(result?.isSaved))
    } catch {
      // Leave current state unchanged if request fails
    } finally {
      setIsTogglingSave(false)
    }
  }

  function handleBookingSuccess() {
    setReloadTick((prev) => prev + 1)
  }

  function handleRetry() {
    setIsLoading(true)
    setError(null)
    setReloadTick((prev) => prev + 1)
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-primary-text">
      <Navbar />

      <main className="flex-1">
        {isLoading && <EventDetailsSkeleton />}

        {!isLoading && (error || !eventData) && (
          <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-error-subtle">
              <AlertCircle className="h-7 w-7 text-error" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-2xl font-bold text-primary-text">
              {error?.status === 404 ? 'Event not found' : 'Something went wrong'}
            </h1>
            <p className="mt-2 text-sm text-secondary-text">
              {error?.status === 404
                ? 'This event may have been removed, cancelled, or the link is incorrect.'
                : error?.message || 'Unable to load event details right now.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Explore Events
              </Link>
              {error?.status !== 404 && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-primary-text transition-colors hover:bg-surface-subtle cursor-pointer"
                >
                  Try again
                </button>
              )}
            </div>
          </div>
        )}

        {!isLoading && !error && eventData && (
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <EventHero
              event={eventData}
              isSaved={isSaved}
              isTogglingSave={isTogglingSave}
              onToggleSave={handleToggleSave}
              showSaveButton={!isAdmin}
            />

            <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              {/* Left column: About, Highlights, Date & time, Location, Speakers, Organizer */}
              <div className="lg:col-span-7">
                <EventInfoSections event={eventData} />
              </div>

              {/* Right column: Sticky Tickets + Schedule & agenda */}
              <div className="space-y-5 lg:sticky lg:top-20 lg:col-span-5">
                <TicketBookingCard
                  event={eventData}
                  onBookingSuccess={handleBookingSuccess}
                />
                <EventScheduleCard schedule={eventData.schedule} />
              </div>
            </div>

            <SimilarEventsSection
              category={eventData.category}
              events={relatedEvents}
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
