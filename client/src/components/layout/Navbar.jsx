import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, MapPin, Menu, Search, Ticket, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.jsx'

export default function Navbar({
  cities = [],
  selectedCity = '',
  onCityChange,
  onSearch,
}) {
  const [query, setQuery] = useState('')
  const [localCity, setLocalCity] = useState(selectedCity)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const { user, isAuthenticated, isCheckingAuth, logout } = useAuth()
  const navigate = useNavigate()

  const cityValue = onCityChange ? selectedCity : localCity
  const displayName = user?.name || user?.username || 'Account'
  const userInitial = displayName.trim().charAt(0).toUpperCase()
  const dashboardPath =
    user?.role === 'ADMIN'
      ? '/admin'
      : user?.role === 'ORGANIZER'
        ? '/organizer'
        : '/dashboard'

  function handleCityInput(e) {
    const value = e.target.value
    if (onCityChange) {
      onCityChange(value)
    } else {
      setLocalCity(value)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = query.trim()

    if (onSearch) {
      onSearch({ q: trimmed, city: cityValue })
      setIsMobileMenuOpen(false)
      return
    }

    const params = new URLSearchParams()
    if (trimmed) params.set('q', trimmed)
    if (cityValue) params.set('city', cityValue)
    const search = params.toString()
    navigate(search ? `/events?${search}` : '/events')
    setIsMobileMenuOpen(false)
  }

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await logout()
      setIsMobileMenuOpen(false)
      navigate('/', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 text-primary-text transition-opacity hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">Eventora</span>
        </Link>

        {/* Desktop Search Card */}
        <form
          onSubmit={handleSubmit}
          className="hidden flex-1 max-w-2xl items-center gap-1.5 rounded-2xl border border-border bg-surface p-1 shadow-sm md:flex"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-secondary-text"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by event name, venue, or category..."
              aria-label="Search events"
              className="w-full rounded-xl bg-transparent py-2 pr-3 pl-10 text-sm text-primary-text placeholder:text-secondary-text focus:outline-none"
            />
          </div>

          <div className="h-6 w-px bg-border" aria-hidden="true" />

          <div className="relative w-40 shrink-0 lg:w-44">
            <MapPin
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-secondary-text"
              aria-hidden="true"
            />
            <select
              value={cityValue}
              onChange={handleCityInput}
              aria-label="Select city"
              className="w-full rounded-xl bg-transparent py-2 pr-7 pl-9 text-sm text-primary-text focus:outline-none cursor-pointer"
            >
              <option value="">All cities</option>
              {cities.map((item) => (
                <option key={item.city} value={item.city}>
                  {item.city}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Desktop Nav Links */}
        <nav className="hidden shrink-0 items-center gap-2 md:flex">
          <Link
            to="/events"
            className="rounded-lg px-3 py-2 text-sm font-medium text-secondary-text transition-colors hover:bg-surface-subtle hover:text-primary-text"
          >
            Explore
          </Link>

          {isCheckingAuth ? (
            <div
              aria-hidden="true"
              className="h-9 w-28 rounded-lg bg-surface-subtle animate-pulse"
            />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-2 pl-1">
              <Link
                to={dashboardPath}
                title="Go to dashboard"
                className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pr-3 pl-1 transition-colors hover:border-primary/40 hover:bg-surface-subtle"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-subtle text-xs font-semibold text-primary">
                  {userInitial}
                </span>
                <span className="max-w-35 truncate text-sm font-medium text-primary-text">
                  {displayName}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-primary-text transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                <LogOut className="h-4 w-4 text-secondary-text" aria-hidden="true" />
                {isLoggingOut ? 'Logging out...' : 'Log out'}
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-primary-text transition-colors hover:bg-surface-subtle"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-hover"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={isMobileMenuOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-primary-text transition-colors hover:bg-surface-subtle md:hidden cursor-pointer"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {isMobileMenuOpen && (
        <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
          {/* Mobile Search Card */}
          <form
            onSubmit={handleSubmit}
            className="mb-4 flex flex-col gap-2 rounded-2xl border border-border bg-surface p-2 shadow-sm"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-secondary-text"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by event name, venue, or category..."
                aria-label="Search events"
                className="w-full rounded-xl bg-transparent py-2.5 pr-3 pl-10 text-sm text-primary-text placeholder:text-secondary-text focus:outline-none"
              />
            </div>

            <div className="h-px w-full bg-border" aria-hidden="true" />

            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-secondary-text"
                aria-hidden="true"
              />
              <select
                value={cityValue}
                onChange={handleCityInput}
                aria-label="Select city"
                className="w-full rounded-xl bg-transparent py-2.5 pr-8 pl-10 text-sm text-primary-text focus:outline-none cursor-pointer"
              >
                <option value="">All cities</option>
                {cities.map((item) => (
                  <option key={item.city} value={item.city}>
                    {item.city}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-hover cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex flex-col gap-1">
            <Link
              to="/events"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 bg-gray-200 text-sm font-medium text-primary-text hover:bg-surface-subtle"
            >
              Explore events
            </Link>

            {isCheckingAuth ? (
              <div
                aria-hidden="true"
                className="mt-2 h-10 w-full rounded-lg bg-surface-subtle animate-pulse"
              />
            ) : isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="mt-2 flex items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2 transition-colors hover:border-primary/40 hover:bg-surface-subtle"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-xs font-semibold text-primary">
                    {userInitial}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-primary-text">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-secondary-text">
                        {user.email}
                      </p>
                    )}
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-primary-text transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 text-secondary-text" aria-hidden="true" />
                  {isLoggingOut ? 'Logging out...' : 'Log out'}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 bg-gray-200 text-sm font-medium text-primary-text hover:bg-surface-subtle"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 bg-gray-200 text-sm font-medium text-primary-text hover:bg-surface-subtle"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
