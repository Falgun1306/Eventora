import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/layout/Navbar.jsx'
import Footer from '../components/layout/Footer.jsx'
import HeroSection from '../components/home/HeroSection.jsx'
import CategoryGrid from '../components/home/CategoryGrid.jsx'
import EventSection from '../components/home/EventSection.jsx'
import ErrorState from '../components/common/ErrorState.jsx'
import { useHomePage } from '../hooks/useHomePage.jsx'
import { listEvents } from '../api/event.api.js'

export default function HomePage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const navigate = useNavigate()
    const [showOnline, setShowOnline] = useState(false)
    const [onlineEvents, setOnlineEvents] = useState([])
    const [isOnlineLoading, setIsOnlineLoading] = useState(false)
    const [onlineError, setOnlineError] = useState(null)
    const [onlineRetryCount, setOnlineRetryCount] = useState(0)

    const selectedCity = searchParams.get('city') || ''

    const {
        featured,
        trending,
        upcoming,
        categories,
        cities,
        isLoading,
        error,
        refetch,
    } = useHomePage({ city: selectedCity, limit: 4 })

    useEffect(() => {
        if (!showOnline) return

        const controller = new AbortController()

        async function loadOnlineEvents() {
            setIsOnlineLoading(true)
            setOnlineError(null)
            try {
                const { items } = await listEvents(
                    { online: 'true', limit: 8 },
                    { signal: controller.signal }
                )
                setOnlineEvents(items)
            } catch (err) {
                if (axios.isCancel(err) || err?.code === 'ERR_CANCELED') {
                    return
                }
                setOnlineError(err?.message || 'Failed to load online events')
            } finally {
                if (!controller.signal.aborted) {
                    setIsOnlineLoading(false)
                }
            }
        }

        loadOnlineEvents()

        return () => controller.abort()
    }, [showOnline, onlineRetryCount])

    function handleCityChange(city) {
        const nextParams = new URLSearchParams(searchParams)
        if (city) {
            nextParams.set('city', city)
        } else {
            nextParams.delete('city')
        }
        setSearchParams(nextParams)
    }

    function handleClearCity() {
        handleCityChange('')
    }

    function handleSearch({ q, city }) {
        const params = new URLSearchParams()
        if (q) params.set('q', q)
        if (city) params.set('city', city)
        const query = params.toString()
        navigate(query ? `/events?${query}` : '/events')
    }

    function scrollToSection(sectionId) {
        requestAnimationFrame(() => {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        })
    }

    function handleQuickAction(action) {
        if (action === 'trending') {
            scrollToSection('trending-events')
            return
        }
        if (action === 'upcoming') {
            scrollToSection('upcoming-events')
            return
        }
        if (action === 'online') {
            setShowOnline((prev) => {
                const next = !prev
                if (next) {
                    scrollToSection('online-events')
                }
                return next
            })
        }
    }

    const cityQuery = selectedCity
        ? `&city=${encodeURIComponent(selectedCity)}`
        : ''

    return (
        <div className="flex min-h-screen flex-col bg-background text-primary-text">
            <Navbar
                cities={cities}
                selectedCity={selectedCity}
                onCityChange={handleCityChange}
                onSearch={handleSearch}
            />

            <main className="flex-1">
                <HeroSection
                    onQuickAction={handleQuickAction}
                    isOnlineActive={showOnline}
                />

                <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
                    {error && (
                        <div className="pt-8">
                            <ErrorState
                                title="Unable to load homepage events"
                                message={error}
                                onRetry={refetch}
                            />
                        </div>
                    )}

                    <CategoryGrid categories={categories} isLoading={isLoading} />

                    <div className="divide-y divide-border border-t border-border">
                        {showOnline && (
                            <div id="online-events" className="scroll-mt-20">
                                {onlineError ? (
                                    <div className="py-10">
                                        <ErrorState
                                            title="Unable to load online events"
                                            message={onlineError}
                                            onRetry={() => setOnlineRetryCount((c) => c + 1)}
                                        />
                                    </div>
                                ) : (
                                    <EventSection
                                        title="Online Events"
                                        subtitle="Join live sessions and workshops from anywhere"
                                        events={onlineEvents}
                                        isLoading={isOnlineLoading}
                                        viewAllLink={null}
                                        emptyTitle="No online events available"
                                        emptyDescription="Check back soon for live virtual experiences."
                                        emptyActionLabel="Hide online filter"
                                        onEmptyAction={() => setShowOnline(false)}
                                    />
                                )}
                            </div>
                        )}

                        <EventSection
                            id="featured-events"
                            title="Featured Events"
                            subtitle={
                                selectedCity
                                    ? `Handpicked highlights happening in ${selectedCity}`
                                    : 'Handpicked highlights you should not miss'
                            }
                            events={featured}
                            isLoading={isLoading}
                            viewAllLink={
                                selectedCity
                                    ? `/events?city=${encodeURIComponent(selectedCity)}`
                                    : '/events'
                            }
                            emptyTitle={
                                selectedCity
                                    ? `No featured events in ${selectedCity}`
                                    : 'No featured events right now'
                            }
                            emptyDescription={
                                selectedCity
                                    ? 'Try switching to all cities to explore more featured experiences.'
                                    : 'Check back soon for new featured events.'
                            }
                            emptyActionLabel={selectedCity ? 'Show all cities' : undefined}
                            onEmptyAction={selectedCity ? handleClearCity : undefined}
                        />

                        <EventSection
                            id="trending-events"
                            title="Trending Now"
                            subtitle={
                                selectedCity
                                    ? `Most booked events in ${selectedCity} over the last 30 days`
                                    : 'Popular events getting the most bookings right now'
                            }
                            events={trending}
                            isLoading={isLoading}
                            viewAllLink={`/events?sort=trending${cityQuery}`}
                            emptyTitle={
                                selectedCity
                                    ? `No trending events in ${selectedCity}`
                                    : 'No trending events yet'
                            }
                            emptyDescription="Check back soon or browse events across all cities."
                            emptyActionLabel={selectedCity ? 'Show all cities' : undefined}
                            onEmptyAction={selectedCity ? handleClearCity : undefined}
                        />

                        <EventSection
                            id="upcoming-events"
                            title="Upcoming Events"
                            subtitle={
                                selectedCity
                                    ? `Coming up soon in ${selectedCity}`
                                    : 'Fresh events starting soonest near you and online'
                            }
                            events={upcoming}
                            isLoading={isLoading}
                            viewAllLink={`/events?sort=soonest${cityQuery}`}
                            emptyTitle={
                                selectedCity
                                    ? `No upcoming events in ${selectedCity}`
                                    : 'No upcoming events scheduled'
                            }
                            emptyDescription="New events are added regularly—check back soon!"
                            emptyActionLabel={selectedCity ? 'Show all cities' : undefined}
                            onEmptyAction={selectedCity ? handleClearCity : undefined}
                        />
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
