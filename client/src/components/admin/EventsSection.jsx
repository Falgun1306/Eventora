import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Ban,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import {
  approveAdminEvent,
  createAdminEvent,
  deleteAdminEvent,
  getAdminCategories,
  getAdminEvent,
  getAdminVenues,
  listAdminEvents,
  listAdminOrganizers,
  rejectAdminEvent,
  updateAdminEvent,
  updateAdminEventFeatured,
  updateAdminEventStatus,
} from '../../api/admin.auth.js'
import { ConfirmModal } from './AdminModals.jsx'
import EventFormModal from './EventFormModal.jsx'
import { formatDate, useDebouncedValue } from './adminUtils.js'

const PAGE_SIZE = 10

const STATUS_STYLE = {
  PUBLISHED: 'bg-[#E6F5F0] text-[#099F69]',
  DRAFT: 'bg-[#EBF2F5] text-[#4D595E]',
  CANCELLED: 'bg-[#F9E2E6] text-[#D02241]',
  COMPLETED: 'bg-[#EAF3FD] text-[#245DA8]',
}

const APPROVAL_STYLE = {
  APPROVED: 'bg-[#E6F5F0] text-[#099F69]',
  PENDING: 'bg-[#FEEFE1] text-[#D17824]',
  REJECTED: 'bg-[#F9E2E6] text-[#D02241]',
  NOT_SUBMITTED: 'bg-[#EBF2F5] text-[#77878F]',
}

function ReasonModal({ title, description, label, placeholder, confirmLabel, onSubmit, onClose }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleConfirm(e) {
    e.preventDefault()
    if (confirmLabel === 'Reject Event' && reason.trim().length < 5) {
      setError('Please enter at least 5 characters explaining the rejection.')
      return
    }
    setIsSubmitting(true)
    setError('')
    try {
      await onSubmit(reason.trim())
      onClose()
    } catch (err) {
      setError(err?.message || 'Action failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080A]/45 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#DBE6EB] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between">
          <h2 className="text-lg font-bold text-[#111417]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#77878F] hover:bg-[#EBF2F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-4 text-xs text-[#4D595E]">{description}</p>
        <form onSubmit={handleConfirm} className="space-y-4">
          {error && (
            <p className="rounded-xl bg-[#F9E2E6] px-3 py-2 text-xs font-medium text-[#91182D]">
              {error}
            </p>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#262D30]">{label}</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-sm text-[#111417] outline-none focus:border-[#3385F0] focus:bg-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl bg-[#EBF2F5] px-4 py-2 text-xs font-semibold text-[#1B2124]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D02241] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B11D37] disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function EventsSection({
  onNotify,
  openCreateOnMount = false,
  onCreateOpened,
}) {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [activeQueue, setActiveQueue] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [featuredFilter, setFeaturedFilter] = useState('')
  const [pendingCount, setPendingCount] = useState(0)

  const [categories, setCategories] = useState([])
  const [venues, setVenues] = useState([])
  const [organizers, setOrganizers] = useState([])

  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingEdit, setIsLoadingEdit] = useState(false)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [formModal, setFormModal] = useState(
    openCreateOnMount ? { mode: 'create', event: null } : null,
  )
  const [rejectTarget, setRejectTarget] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  const debouncedSearch = useDebouncedValue(searchInput, 350)

  useEffect(() => {
    if (openCreateOnMount && onCreateOpened) {
      onCreateOpened()
    }
  }, [openCreateOnMount, onCreateOpened])

  // Load dropdown options once
  useEffect(() => {
    const controller = new AbortController()

    async function loadOptions() {
      try {
        const [cats, vens, orgRes] = await Promise.all([
          getAdminCategories({ signal: controller.signal }),
          getAdminVenues({ signal: controller.signal }),
          listAdminOrganizers({ page: 1, limit: 50, status: 'ACTIVE' }, { signal: controller.signal }),
        ])
        if (controller.signal.aborted) return
        setCategories(cats)
        setVenues(vens)
        setOrganizers(orgRes.items)
      } catch {
        // Non-blocking dropdown error
      }
    }

    loadOptions()
    return () => controller.abort()
  }, [reloadTick])

  // Load events list + pending count
  useEffect(() => {
    const controller = new AbortController()

    async function loadEvents() {
      try {
        const [listRes, pendingRes] = await Promise.all([
          listAdminEvents(
            {
              page,
              limit: PAGE_SIZE,
              search: debouncedSearch.trim(),
              status: activeQueue === 'pending' ? '' : statusFilter,
              approvalStatus: activeQueue === 'pending' ? 'PENDING' : '',
              categoryId: categoryFilter,
              isFeatured: featuredFilter,
            },
            { signal: controller.signal },
          ),
          listAdminEvents(
            { page: 1, limit: 1, approvalStatus: 'PENDING' },
            { signal: controller.signal },
          ),
        ])

        if (controller.signal.aborted) return
        setItems(listRes.items)
        setMeta(
          listRes.meta ?? {
            page,
            limit: PAGE_SIZE,
            total: listRes.items.length,
            totalPages: 1,
          },
        )
        setPendingCount(pendingRes.meta?.total ?? 0)
        setError('')
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return
        setError(err?.message || 'Failed to load events.')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadEvents()
    return () => controller.abort()
  }, [page, activeQueue, debouncedSearch, statusFilter, categoryFilter, featuredFilter, reloadTick])

  function refreshList() {
    setIsLoading(true)
    setError('')
    setReloadTick((prev) => prev + 1)
  }

  async function handleOpenEdit(eventRow) {
    setIsLoadingEdit(true)
    try {
      const fullEvent = await getAdminEvent(eventRow.id)
      setFormModal({ mode: 'edit', event: fullEvent })
    } catch (err) {
      onNotify?.(err?.message || 'Failed to load event details.', 'error')
    } finally {
      setIsLoadingEdit(false)
    }
  }

  async function handleFormSubmit(payload) {
    if (formModal?.mode === 'edit' && formModal.event) {
      await updateAdminEvent(formModal.event.id, payload)
      onNotify?.('Event updated successfully.')
    } else {
      await createAdminEvent(payload)
      setPage(1)
      onNotify?.('Event created successfully.')
    }
    refreshList()
  }

  async function handleApprove(eventRow) {
    try {
      await approveAdminEvent(eventRow.id)
      onNotify?.(`"${eventRow.title}" approved and published.`)
      refreshList()
    } catch (err) {
      onNotify?.(err?.message || 'Failed to approve event.', 'error')
    }
  }

  async function handleReject(reason) {
    if (!rejectTarget) return
    await rejectAdminEvent(rejectTarget.id, reason)
    onNotify?.(`"${rejectTarget.title}" rejected.`)
    refreshList()
  }

  async function handleCancel(reason) {
    if (!cancelTarget) return
    await updateAdminEventStatus(cancelTarget.id, 'CANCELLED', reason)
    onNotify?.(`"${cancelTarget.title}" cancelled.`)
    refreshList()
  }

  async function handleToggleFeatured(eventRow) {
    const nextValue = !eventRow.isFeatured
    try {
      await updateAdminEventFeatured(eventRow.id, nextValue)
      onNotify?.(nextValue ? 'Event marked as featured.' : 'Removed from featured.')
      refreshList()
    } catch (err) {
      onNotify?.(err?.message || 'Unable to update featured status.', 'error')
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setIsDeleting(true)
    setDeleteError('')
    try {
      await deleteAdminEvent(deleteTarget.id)
      onNotify?.('Event deleted successfully.')
      setDeleteTarget(null)
      if (items.length === 1 && page > 1) {
        setPage((p) => p - 1)
      }
      refreshList()
    } catch (err) {
      setDeleteError(err?.message || 'Unable to delete event.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#111417]">Events</h1>
          <p className="mt-0.5 text-sm text-[#77878F]">
            Create, edit, approve, feature, and manage all Eventora events
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create', event: null })}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3385F0] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2B71CC]"
        >
          <Plus className="h-4 w-4" />
          Add Event
        </button>
      </div>

      {/* Queue Tabs */}
      <div className="inline-flex rounded-xl border border-[#DBE6EB] bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => {
            setActiveQueue('all')
            setPage(1)
          }}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            activeQueue === 'all'
              ? 'bg-[#EAF3FD] text-[#3385F0]'
              : 'text-[#4D595E] hover:text-[#111417]'
          }`}
        >
          All Events
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveQueue('pending')
            setPage(1)
          }}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            activeQueue === 'pending'
              ? 'bg-[#FEEFE1] text-[#D17824]'
              : 'text-[#4D595E] hover:text-[#111417]'
          }`}
        >
          Pending Approval
          <span
            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
              pendingCount > 0 ? 'bg-[#F68D2A] text-white' : 'bg-[#EBF2F5] text-[#77878F]'
            }`}
          >
            {pendingCount}
          </span>
        </button>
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

      <div className="rounded-2xl border border-[#DBE6EB] bg-white p-5 shadow-xs">
        {/* Filters */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CAEB8]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(1)
              }}
              placeholder="Search title, city, organizer..."
              className="w-full rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] py-2 pr-3 pl-9 text-sm text-[#111417] outline-none focus:border-[#3385F0] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeQueue === 'all' && (
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPage(1)
                }}
                className="rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-xs font-semibold text-[#262D30] outline-none focus:border-[#3385F0]"
              >
                <option value="">All Status</option>
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="CANCELLED">CANCELLED</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            )}

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-xs font-semibold text-[#262D30] outline-none focus:border-[#3385F0]"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={featuredFilter}
              onChange={(e) => {
                setFeaturedFilter(e.target.value)
                setPage(1)
              }}
              className="rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-xs font-semibold text-[#262D30] outline-none focus:border-[#3385F0]"
            >
              <option value="">All Types</option>
              <option value="true">Featured</option>
              <option value="false">Standard</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EBF2F5] bg-[#F7FAFC] text-xs font-semibold text-[#4D595E]">
                <th className="py-3 pl-4 pr-3">Event</th>
                <th className="px-3 py-3">Organizer</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3">Tickets</th>
                <th className="px-3 py-3 text-center">Featured</th>
                <th className="px-3 py-3">Status / Approval</th>
                <th className="py-3 pl-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF2F5]">
              {isLoading &&
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={7} className="px-4 py-3.5">
                      <div className="h-10 w-full animate-pulse rounded-lg bg-[#F7FAFC]" />
                    </td>
                  </tr>
                ))}

              {!isLoading &&
                items.map((eventRow) => {
                  const canViewPublic =
                    eventRow.status === 'PUBLISHED' || eventRow.status === 'COMPLETED'
                  const canReview =
                    eventRow.status !== 'CANCELLED' &&
                    eventRow.status !== 'COMPLETED' &&
                    eventRow.approvalStatus !== 'APPROVED'

                  return (
                    <tr key={eventRow.id} className="transition-colors hover:bg-[#F7FAFC]">
                      <td className="py-3 pl-4 pr-3">
                        <div className="flex items-center gap-3">
                          {eventRow.bannerUrl ? (
                            <img
                              src={eventRow.bannerUrl}
                              alt={eventRow.title}
                              className="h-11 w-16 shrink-0 rounded-lg border border-[#EBF2F5] object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-[#EAF3FD] text-[#3385F0]">
                              <CalendarDays className="h-5 w-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#111417]">
                              {eventRow.title}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#77878F]">
                              <span className="rounded bg-[#EAF3FD] px-1.5 py-0.5 text-[10px] font-semibold text-[#245DA8]">
                                {eventRow.category?.name}
                              </span>
                              {eventRow.isOnline ? (
                                <span className="inline-flex items-center gap-0.5">
                                  <Globe className="h-3 w-3" />
                                  Online
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 truncate">
                                  <MapPin className="h-3 w-3" />
                                  {eventRow.venue?.city || 'Venue TBA'}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <p className="truncate text-xs font-semibold text-[#111417]">
                          {eventRow.organizer?.organizationName || eventRow.organizer?.name}
                        </p>
                        <p className="truncate text-xs text-[#77878F]">
                          {eventRow.organizer?.email}
                        </p>
                      </td>

                      <td className="px-3 py-3 text-xs text-[#4D595E]">
                        {formatDate(eventRow.startTime)}
                      </td>

                      <td className="px-3 py-3 text-xs">
                        <p className="font-semibold text-[#111417]">
                          {eventRow.availability?.soldTickets ?? 0} /{' '}
                          {eventRow.availability?.totalTickets ?? eventRow.capacity}
                        </p>
                        <p className="text-[#77878F]">
                          {eventRow.bookingCount ?? 0} bookings
                        </p>
                      </td>

                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(eventRow)}
                          title={eventRow.isFeatured ? 'Remove featured' : 'Mark as featured'}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                            eventRow.isFeatured
                              ? 'bg-[#FEEFE1] text-[#F68D2A]'
                              : 'text-[#9CAEB8] hover:bg-[#EBF2F5] hover:text-[#4D595E]'
                          }`}
                        >
                          <Star
                            className={`h-4 w-4 ${eventRow.isFeatured ? 'fill-[#F68D2A]' : ''}`}
                          />
                        </button>
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              STATUS_STYLE[eventRow.status] || STATUS_STYLE.DRAFT
                            }`}
                          >
                            {eventRow.status}
                          </span>
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              APPROVAL_STYLE[eventRow.approvalStatus] ||
                              APPROVAL_STYLE.NOT_SUBMITTED
                            }`}
                          >
                            {eventRow.approvalStatus.replace('_', ' ')}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 pl-2 pr-4">
                        <div className="flex items-center justify-end gap-1">
                          {canReview && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleApprove(eventRow)}
                                title="Approve & publish"
                                className="rounded-lg p-1.5 text-[#099F69] hover:bg-[#E6F5F0]"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectTarget(eventRow)}
                                title="Reject event"
                                className="rounded-lg p-1.5 text-[#D17824] hover:bg-[#FEEFE1]"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}

                          {canViewPublic && (
                            <Link
                              to={`/events/${eventRow.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open public page"
                              className="rounded-lg p-1.5 text-[#4D595E] hover:bg-[#EBF2F5] hover:text-[#111417]"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => handleOpenEdit(eventRow)}
                            disabled={isLoadingEdit}
                            title="Edit event"
                            className="rounded-lg p-1.5 text-[#3385F0] hover:bg-[#EAF3FD] disabled:opacity-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          {eventRow.status !== 'CANCELLED' &&
                            eventRow.status !== 'COMPLETED' && (
                              <button
                                type="button"
                                onClick={() => setCancelTarget(eventRow)}
                                title="Cancel event"
                                className="rounded-lg p-1.5 text-[#F68D2A] hover:bg-[#FEEFE1]"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            )}

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('')
                              setDeleteTarget(eventRow)
                            }}
                            title="Delete event"
                            className="rounded-lg p-1.5 text-[#D02241] hover:bg-[#F9E2E6]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

              {!isLoading && items.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-[#77878F]">
                    {activeQueue === 'pending'
                      ? 'No events are currently awaiting approval.'
                      : 'No events match your current filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EBF2F5] pt-4 text-xs text-[#77878F]">
          <span>
            Page <strong className="text-[#111417]">{meta.page}</strong> of{' '}
            <strong className="text-[#111417]">{meta.totalPages}</strong> ·{' '}
            <strong className="text-[#111417]">{meta.total}</strong> total events
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || isLoading}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DBE6EB] px-2.5 py-1.5 font-semibold text-[#262D30] hover:bg-[#F7FAFC] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page >= meta.totalPages || isLoading}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DBE6EB] px-2.5 py-1.5 font-semibold text-[#262D30] hover:bg-[#F7FAFC] disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {formModal && (
        <EventFormModal
          mode={formModal.mode}
          initialData={formModal.event}
          categories={categories}
          venues={venues}
          organizers={organizers}
          onSubmit={handleFormSubmit}
          onClose={() => setFormModal(null)}
        />
      )}

      {rejectTarget && (
        <ReasonModal
          title="Reject Event"
          description={`Provide feedback for "${rejectTarget.title}" so the organizer can update and resubmit.`}
          label="Rejection Reason *"
          placeholder="Explain what needs to be updated..."
          confirmLabel="Reject Event"
          onSubmit={handleReject}
          onClose={() => setRejectTarget(null)}
        />
      )}

      {cancelTarget && (
        <ReasonModal
          title="Cancel Event"
          description={`Are you sure you want to cancel "${cancelTarget.title}"?`}
          label="Cancellation Reason (optional)"
          placeholder="Why is this event being cancelled?"
          confirmLabel="Cancel Event"
          onSubmit={handleCancel}
          onClose={() => setCancelTarget(null)}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Event"
          description={`Permanently delete "${deleteTarget.title}"? Events with existing bookings cannot be deleted and should be cancelled instead.`}
          confirmLabel="Delete Event"
          tone="danger"
          error={deleteError}
          isSubmitting={isDeleting}
          onConfirm={handleConfirmDelete}
          onClose={() => {
            setDeleteTarget(null)
            setDeleteError('')
          }}
        />
      )}
    </div>
  )
}
