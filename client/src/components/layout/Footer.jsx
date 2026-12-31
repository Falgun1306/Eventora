import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Ticket } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.jsx'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const { user, isAuthenticated, isCheckingAuth, logout } = useAuth()
  const navigate = useNavigate()

  const displayName = user?.name || user?.username || 'Account'

  async function handleLogout() {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 text-primary-text">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary">
                <Ticket className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">Eventora</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary-text">
              Discover concerts, tech meetups, workshops, and live experiences worth attending—in your city or online.
            </p>
          </div>

          {/* Discover */}
          <div>
            <h3 className="text-sm font-semibold text-primary-text">Discover</h3>
            <ul className="mt-3 space-y-2 text-sm text-secondary-text">
              <li>
                <Link to="/events" className="transition-colors hover:text-primary">
                  All events
                </Link>
              </li>
              <li>
                <Link to="/events?sort=trending" className="transition-colors hover:text-primary">
                  Trending
                </Link>
              </li>
              <li>
                <Link to="/events?sort=soonest" className="transition-colors hover:text-primary">
                  Upcoming
                </Link>
              </li>
              <li>
                <Link to="/events?online=true" className="transition-colors hover:text-primary">
                  Online events
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold text-primary-text">Account</h3>
            <ul className="mt-3 space-y-2 text-sm text-secondary-text">
              {isCheckingAuth ? (
                <li aria-hidden="true">
                  <div className="h-4 w-24 rounded bg-surface-subtle animate-pulse" />
                </li>
              ) : isAuthenticated ? (
                <>
                  <li className="truncate font-medium text-primary-text">
                    {displayName}
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      {isLoggingOut ? 'Logging out...' : 'Log out'}
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-primary">
                      Log in
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-primary">
                      Create account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-secondary-text sm:flex-row">
          <p>© {CURRENT_YEAR} Eventora. All rights reserved.</p>
          <p>Discover experiences worth attending.</p>
        </div>
      </div>
    </footer>
  )
}
