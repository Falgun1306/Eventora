import { useEffect, useState } from 'react'
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  CalendarDays,
  ChevronRight,
  Plus,
  RefreshCw,
  ShieldBan,
  UserCheck,
  Users,
} from 'lucide-react'
import {
  getAdminOverviewStats,
  listAdminOrganizers,
  listAdminUsers,
} from '../../api/admin.auth.js'
import { formatDate, getInitials } from './adminUtils.js'

export default function AdminOverviewSection({
  onNavigate,
  onQuickAddEvent,
  onQuickAddUser,
  onQuickAddOrganizer,
}) {
  const [stats, setStats] = useState(null)
  const [recentUsers, setRecentUsers] = useState([])
  const [recentOrganizers, setRecentOrganizers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const [statsData, usersData, organizersData] = await Promise.all([
          getAdminOverviewStats({ signal: controller.signal }),
          listAdminUsers({ page: 1, limit: 5 }, { signal: controller.signal }),
          listAdminOrganizers({ page: 1, limit: 5 }, { signal: controller.signal }),
        ])
        if (controller.signal.aborted) return
        setStats(statsData)
        setRecentUsers(usersData.items)
        setRecentOrganizers(organizersData.items)
        setError('')
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return
        setError(err?.message || 'Failed to load dashboard overview.')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    load()
    return () => controller.abort()
  }, [reloadTick])

  function handleRefresh() {
    setIsLoading(true)
    setError('')
    setReloadTick((prev) => prev + 1)
  }

  const kpis = [
    {
      title: 'Total Users',
      value: stats?.totalUsers ?? 0,
      icon: Users,
      bg: 'bg-[#EAF3FD]',
      color: 'text-[#3385F0]',
      helper: 'Manage attendee accounts',
      target: 'users',
    },
    {
      title: 'Active Users',
      value: stats?.activeUsers ?? 0,
      icon: UserCheck,
      bg: 'bg-[#E6F5F0]',
      color: 'text-[#099F69]',
      helper: 'Currently active attendees',
      target: 'users',
    },
    {
      title: 'Blocked Users',
      value: stats?.blockedUsers ?? 0,
      icon: ShieldBan,
      bg: 'bg-[#F9E2E6]',
      color: 'text-[#D02241]',
      helper: 'Restricted accounts',
      target: 'users',
    },
    {
      title: 'Total Organizers',
      value: stats?.totalOrganizers ?? 0,
      icon: Building2,
      bg: 'bg-[#F2E4FE]',
      color: 'text-[#742DAF]',
      helper: `${stats?.unverifiedOrganizers ?? 0} awaiting verification`,
      target: 'organizers',
    },
    {
      title: 'Verified Organizers',
      value: stats?.verifiedOrganizers ?? 0,
      icon: BadgeCheck,
      bg: 'bg-[#E0F3FA]',
      color: 'text-[#0DA6D6]',
      helper: 'Approved host profiles',
      target: 'organizers',
    },
    {
      title: 'Published Events',
      value: stats?.publishedEvents ?? 0,
      icon: CalendarDays,
      bg: 'bg-[#FEEFE1]',
      color: 'text-[#F68D2A]',
      helper: `${stats?.pendingEvents ?? 0} pending approval`,
      target: 'events',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#111417]">Overview</h1>
          <p className="mt-0.5 text-sm text-[#77878F]">
            Live summary of users, organizers, and published events
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DBE6EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#262D30] transition-colors hover:bg-[#F7FAFC] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={onQuickAddEvent}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#3385F0] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2B71CC]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Event
          </button>
          <button
            type="button"
            onClick={onQuickAddUser}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EBF2F5] px-3.5 py-2 text-xs font-semibold text-[#1B2124] transition-colors hover:bg-[#DBE6EB]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add User
          </button>
          <button
            type="button"
            onClick={onQuickAddOrganizer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EBF2F5] px-3.5 py-2 text-xs font-semibold text-[#1B2124] transition-colors hover:bg-[#DBE6EB]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Organizer
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#F2C1CA] bg-[#F9E2E6] px-4 py-3 text-sm text-[#91182D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D02241]" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Grid (Aurora card style) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.title}
              className="flex flex-col justify-between rounded-2xl border border-[#DBE6EB] bg-white p-5 shadow-xs transition-colors hover:border-[#C3D3DB]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#77878F]">{kpi.title}</p>
                  {isLoading ? (
                    <div className="mt-3 h-8 w-20 animate-pulse rounded-lg bg-[#EBF2F5]" />
                  ) : (
                    <p className="mt-2 text-3xl font-medium tracking-tight text-[#111417]">
                      {kpi.value.toLocaleString()}
                    </p>
                  )}
                </div>
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${kpi.bg}`}
                >
                  <Icon className={`h-6 w-6 ${kpi.color}`} />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#EBF2F5] pt-3">
                <span className="text-xs font-medium text-[#77878F]">{kpi.helper}</span>
                {kpi.target && (
                  <button
                    type="button"
                    onClick={() => onNavigate(kpi.target)}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3385F0] hover:underline"
                  >
                    View
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Users & Recent Organizers */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-[#DBE6EB] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBF2F5] px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-[#111417]">Recent Users</h2>
              <p className="text-xs text-[#77878F]">Latest registered attendee accounts</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('users')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3385F0] hover:underline"
            >
              View all
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#EBF2F5]">
            {isLoading &&
              Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="h-9 w-9 animate-pulse rounded-full bg-[#EBF2F5]" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-36 animate-pulse rounded bg-[#EBF2F5]" />
                    <div className="h-3 w-48 animate-pulse rounded bg-[#F7FAFC]" />
                  </div>
                </div>
              ))}

            {!isLoading &&
              recentUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[#F7FAFC]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF3FD] text-xs font-bold text-[#245DA8]">
                      {getInitials(user.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#111417]">{user.name}</p>
                      <p className="truncate text-xs text-[#77878F]">{user.email}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        user.status === 'ACTIVE'
                          ? 'bg-[#E6F5F0] text-[#099F69]'
                          : 'bg-[#F9E2E6] text-[#D02241]'
                      }`}
                    >
                      {user.status}
                    </span>
                    <p className="mt-1 text-[11px] text-[#9CAEB8]">{formatDate(user.createdAt)}</p>
                  </div>
                </div>
              ))}

            {!isLoading && recentUsers.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-[#77878F]">No users found yet.</p>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#DBE6EB] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#EBF2F5] px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-[#111417]">Recent Organizers</h2>
              <p className="text-xs text-[#77878F]">Latest organization accounts</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('organizers')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3385F0] hover:underline"
            >
              View all
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="divide-y divide-[#EBF2F5]">
            {isLoading &&
              Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="h-9 w-9 animate-pulse rounded-full bg-[#EBF2F5]" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-36 animate-pulse rounded bg-[#EBF2F5]" />
                    <div className="h-3 w-48 animate-pulse rounded bg-[#F7FAFC]" />
                  </div>
                </div>
              ))}

            {!isLoading &&
              recentOrganizers.map((org) => (
                <div
                  key={org.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[#F7FAFC]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2E4FE] text-xs font-bold text-[#742DAF]">
                      {getInitials(org.profile?.organizationName || org.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#111417]">
                        {org.profile?.organizationName || org.name}
                      </p>
                      <p className="truncate text-xs text-[#77878F]">{org.email}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        org.profile?.isVerified
                          ? 'bg-[#EAF3FD] text-[#245DA8]'
                          : 'bg-[#FEEFE1] text-[#D17824]'
                      }`}
                    >
                      <BadgeCheck className="h-3 w-3" />
                      {org.profile?.isVerified ? 'Verified' : 'Unverified'}
                    </span>
                    <p className="mt-1 text-[11px] text-[#9CAEB8]">{formatDate(org.createdAt)}</p>
                  </div>
                </div>
              ))}

            {!isLoading && recentOrganizers.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-[#77878F]">
                No organizers found yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
