import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  UserCog,
  Users,
  X,
} from 'lucide-react'
import AdminAccountSection from '../components/admin/AdminAccountSection.jsx'
import AdminOverviewSection from '../components/admin/AdminOverviewSection.jsx'
import EventsSection from '../components/admin/EventsSection.jsx'
import OrganizersSection from '../components/admin/OrganizersSection.jsx'
import UsersSection from '../components/admin/UsersSection.jsx'
import { getInitials } from '../components/admin/adminUtils.js'
import { useAuth } from '../hooks/useAuth.jsx'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'organizers', label: 'Organizers', icon: UserCog },
  { id: 'events', label: 'Events', icon: CalendarDays },
  { id: 'account', label: 'Account', icon: ShieldCheck },
]

function EventoraBrand() {
  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2 text-primary-text transition-opacity hover:opacity-90"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary">
        <Ticket className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="text-lg font-bold tracking-tight">Eventora</span>
    </Link>
  )
}

export default function AdminDashboard() {
  const { user, isAuthenticated, isCheckingAuth, logout } = useAuth()
  const [activeNav, setActiveNav] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [openCreateEvent, setOpenCreateEvent] = useState(false)
  const [openCreateUser, setOpenCreateUser] = useState(false)
  const [openCreateOrganizer, setOpenCreateOrganizer] = useState(false)
  const [toast, setToast] = useState(null)

  const handleNotify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  // 1. Wait for session verification
  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F7FAFC]">
        <EventoraBrand />
        <p className="text-sm font-medium text-[#77878F]">Verifying admin access...</p>
      </div>
    )
  }

  // 2. Redirect unauthenticated users to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // 3. Block non-admin accounts
  if (user?.role !== 'ADMIN') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFC] px-4">
        <div className="w-full max-w-md rounded-2xl border border-[#DBE6EB] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F9E2E6]">
            <ShieldAlert className="h-7 w-7 text-[#D02241]" />
          </div>
          <h1 className="text-xl font-bold text-[#111417]">Access Denied</h1>
          <p className="mt-2 text-sm text-[#4D595E]">
            This admin dashboard is restricted to <span className="font-semibold">ADMIN</span>{' '}
            accounts. You are currently signed in as{' '}
            <span className="font-semibold">{user?.role || 'USER'}</span>.
          </p>
          <div className="mt-6 flex items-center justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3385F0] px-4 py-2 text-sm font-semibold text-white hover:bg-[#2B71CC]"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const activeNavItem = NAV_ITEMS.find((item) => item.id === activeNav) || NAV_ITEMS[0]

  return (
    <div className="flex min-h-screen bg-[#F7FAFC] text-[#111417]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#06080A]/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[256px] shrink-0 flex-col border-r border-[#DBE6EB] bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#EBF2F5] px-5">
          <EventoraBrand />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#77878F] hover:bg-[#EBF2F5] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-[#9CAEB8]">
            Admin Panel
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeNav === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id)
                  setSidebarOpen(false)
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#EAF3FD] font-semibold text-[#3385F0]'
                    : 'text-[#4D595E] hover:bg-[#F7FAFC] hover:text-[#111417]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-[#EBF2F5] p-3">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#4D595E] transition-colors hover:bg-[#F7FAFC] hover:text-[#111417]"
          >
            <Home className="h-4.5 w-4.5" />
            Back to Site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#D02241] transition-colors hover:bg-[#F9E2E6]"
          >
            <LogOut className="h-4.5 w-4.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#DBE6EB] bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#4D595E] hover:bg-[#EBF2F5] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm">
              <span className="text-[#9CAEB8]">Admin</span>
              <span className="mx-1.5 text-[#C3D3DB]">/</span>
              <span className="font-semibold text-[#111417]">{activeNavItem.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveNav('account')}
            className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2.5 transition-colors hover:bg-[#F7FAFC]"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF3FD] text-xs font-bold text-[#3385F0]">
              {getInitials(user?.name || 'Admin')}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-tight text-[#111417]">
                {user?.name || 'Admin'}
              </p>
              <p className="text-[11px] leading-tight text-[#099F69]">{user?.role}</p>
            </div>
          </button>
        </header>

        {/* Active Section */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          {activeNav === 'overview' && (
            <AdminOverviewSection
              onNavigate={(section) => setActiveNav(section)}
              onQuickAddEvent={() => {
                setOpenCreateEvent(true)
                setActiveNav('events')
              }}
              onQuickAddUser={() => {
                setOpenCreateUser(true)
                setActiveNav('users')
              }}
              onQuickAddOrganizer={() => {
                setOpenCreateOrganizer(true)
                setActiveNav('organizers')
              }}
            />
          )}

          {activeNav === 'users' && (
            <UsersSection
              onNotify={handleNotify}
              openCreateOnMount={openCreateUser}
              onCreateOpened={() => setOpenCreateUser(false)}
            />
          )}

          {activeNav === 'organizers' && (
            <OrganizersSection
              onNotify={handleNotify}
              openCreateOnMount={openCreateOrganizer}
              onCreateOpened={() => setOpenCreateOrganizer(false)}
            />
          )}

          {activeNav === 'events' && (
            <EventsSection
              onNotify={handleNotify}
              openCreateOnMount={openCreateEvent}
              onCreateOpened={() => setOpenCreateEvent(false)}
            />
          )}

          {activeNav === 'account' && <AdminAccountSection onNotify={handleNotify} />}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-lg ${
            toast.type === 'error'
              ? 'border-[#F2C1CA] bg-[#F9E2E6] text-[#91182D]'
              : 'border-[#BBE4D5] bg-[#E6F5F0] text-[#05573A]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-[#D02241]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-[#099F69]" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
