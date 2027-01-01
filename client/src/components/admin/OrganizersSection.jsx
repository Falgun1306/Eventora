import { useEffect, useState } from 'react'
import {
  AlertCircle,
  BadgeCheck,
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  ShieldOff,
  Trash2,
} from 'lucide-react'
import {
  createAdminOrganizer,
  deleteAdminOrganizer,
  listAdminOrganizers,
  updateAdminOrganizer,
  updateAdminOrganizerStatus,
  updateAdminOrganizerVerification,
} from '../../api/admin.auth.js'
import { ConfirmModal, DetailModal, OrganizerFormModal } from './AdminModals.jsx'
import { formatDate, getInitials, useDebouncedValue } from './adminUtils.js'

const PAGE_SIZE = 10

export default function OrganizersSection({
  onNotify,
  openCreateOnMount = false,
  onCreateOpened,
}) {
  const [items, setItems] = useState([])
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 })
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [verifiedFilter, setVerifiedFilter] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [viewingOrganizer, setViewingOrganizer] = useState(null)
  const [formModal, setFormModal] = useState(
    openCreateOnMount ? { mode: 'create', organizer: null } : null,
  )
  const [confirmState, setConfirmState] = useState(null)
  const [confirmError, setConfirmError] = useState('')
  const [isConfirmSubmitting, setIsConfirmSubmitting] = useState(false)

  const debouncedSearch = useDebouncedValue(searchInput, 350)

  useEffect(() => {
    if (openCreateOnMount && onCreateOpened) {
      onCreateOpened()
    }
  }, [openCreateOnMount, onCreateOpened])

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const result = await listAdminOrganizers(
          {
            page,
            limit: PAGE_SIZE,
            search: debouncedSearch.trim(),
            status: statusFilter,
            isVerified: verifiedFilter,
          },
          { signal: controller.signal },
        )
        if (controller.signal.aborted) return
        setItems(result.items)
        setMeta(
          result.meta ?? {
            page,
            limit: PAGE_SIZE,
            total: result.items.length,
            totalPages: 1,
          },
        )
        setError('')
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') return
        setError(err?.message || 'Failed to load organizers.')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    load()
    return () => controller.abort()
  }, [page, debouncedSearch, statusFilter, verifiedFilter, reloadTick])

  function refreshList() {
    setIsLoading(true)
    setError('')
    setReloadTick((prev) => prev + 1)
  }

  async function handleFormSubmit(payload) {
    if (formModal?.mode === 'edit' && formModal.organizer) {
      await updateAdminOrganizer(formModal.organizer.id, payload)
      onNotify?.('Organizer updated successfully.')
    } else {
      await createAdminOrganizer(payload)
      setPage(1)
      onNotify?.('Organizer created successfully.')
    }
    refreshList()
  }

  async function handleToggleVerification(organizer) {
    const nextValue = !organizer.profile?.isVerified
    try {
      await updateAdminOrganizerVerification(organizer.id, nextValue)
      onNotify?.(
        nextValue ? 'Organizer marked as verified.' : 'Organizer verification removed.',
      )
      refreshList()
    } catch (err) {
      onNotify?.(err?.message || 'Unable to update verification status.', 'error')
    }
  }

  async function handleConfirmAction() {
    if (!confirmState) return
    setIsConfirmSubmitting(true)
    setConfirmError('')

    try {
      if (confirmState.type === 'delete') {
        await deleteAdminOrganizer(confirmState.organizer.id)
        onNotify?.('Organizer deleted successfully.')
        if (items.length === 1 && page > 1) {
          setPage((p) => p - 1)
        }
      } else if (confirmState.type === 'status') {
        await updateAdminOrganizerStatus(confirmState.organizer.id, confirmState.nextStatus)
        onNotify?.(
          confirmState.nextStatus === 'BLOCKED'
            ? 'Organizer blocked and active sessions revoked.'
            : 'Organizer unblocked successfully.',
        )
      }
      setConfirmState(null)
      refreshList()
    } catch (err) {
      setConfirmError(err?.message || 'Action failed. Please try again.')
    } finally {
      setIsConfirmSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#111417]">Organizers</h1>
          <p className="mt-0.5 text-sm text-[#77878F]">
            Manage event organizer accounts, profiles, and verification
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormModal({ mode: 'create', organizer: null })}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3385F0] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2B71CC]"
        >
          <Plus className="h-4 w-4" />
          Add Organizer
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
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9CAEB8]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(1)
              }}
              placeholder="Search org, slug, name, email..."
              className="w-full rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] py-2 pr-3 pl-9 text-sm text-[#111417] outline-none transition-colors focus:border-[#3385F0] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={verifiedFilter}
              onChange={(e) => {
                setVerifiedFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by verification"
              className="rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-xs font-semibold text-[#262D30] outline-none focus:border-[#3385F0]"
            >
              <option value="">All Verification</option>
              <option value="true">Verified</option>
              <option value="false">Unverified</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              aria-label="Filter by status"
              className="rounded-xl border border-[#DBE6EB] bg-[#F7FAFC] px-3 py-2 text-xs font-semibold text-[#262D30] outline-none focus:border-[#3385F0]"
            >
              <option value="">All Status</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="BLOCKED">BLOCKED</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EBF2F5] bg-[#F7FAFC] text-xs font-semibold text-[#4D595E]">
                <th className="py-3 pl-4 pr-3">Organization</th>
                <th className="px-3 py-3">Contact</th>
                <th className="px-3 py-3">Verification</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Joined</th>
                <th className="py-3 pl-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF2F5]">
              {isLoading &&
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-4 py-3.5">
                      <div className="h-8 w-full animate-pulse rounded-lg bg-[#F7FAFC]" />
                    </td>
                  </tr>
                ))}

              {!isLoading &&
                items.map((org) => {
                  const orgName = org.profile?.organizationName || org.name
                  const isVerified = Boolean(org.profile?.isVerified)
                  return (
                    <tr key={org.id} className="transition-colors hover:bg-[#F7FAFC]">
                      <td className="py-3 pl-4 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2E4FE] text-xs font-bold text-[#742DAF]">
                            {getInitials(orgName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#111417]">{orgName}</p>
                            <p className="truncate text-xs text-[#77878F]">
                              {org.profile?.slug ? `/${org.profile.slug}` : `@${org.username}`} ·{' '}
                              {org.profile?.organizerName || org.name}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <p className="truncate text-xs font-medium text-[#111417]">{org.email}</p>
                        <p className="text-xs text-[#77878F]">
                          {org.profile?.supportPhone || org.phone || 'No phone'}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleVerification(org)}
                          disabled={!org.profile}
                          title={
                            org.profile
                              ? isVerified
                                ? 'Click to unverify'
                                : 'Click to verify'
                              : 'No profile row'
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-40 ${
                            isVerified
                              ? 'bg-[#EAF3FD] text-[#245DA8]'
                              : 'bg-[#FEEFE1] text-[#D17824]'
                          }`}
                        >
                          {isVerified ? (
                            <BadgeCheck className="h-3.5 w-3.5" />
                          ) : (
                            <ShieldOff className="h-3.5 w-3.5" />
                          )}
                          {isVerified ? 'Verified' : 'Unverified'}
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            org.status === 'ACTIVE'
                              ? 'bg-[#E6F5F0] text-[#099F69]'
                              : 'bg-[#F9E2E6] text-[#D02241]'
                          }`}
                        >
                          {org.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs text-[#77878F]">
                        {formatDate(org.createdAt)}
                      </td>
                      <td className="py-3 pl-2 pr-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingOrganizer(org)}
                            title="View details"
                            className="rounded-lg p-1.5 text-[#4D595E] transition-colors hover:bg-[#EBF2F5] hover:text-[#111417]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormModal({ mode: 'edit', organizer: org })}
                            title="Edit organizer"
                            className="rounded-lg p-1.5 text-[#3385F0] transition-colors hover:bg-[#EAF3FD]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmError('')
                              setConfirmState({
                                type: 'status',
                                organizer: org,
                                nextStatus: org.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE',
                              })
                            }}
                            title={org.status === 'ACTIVE' ? 'Block organizer' : 'Unblock organizer'}
                            className={`rounded-lg p-1.5 transition-colors ${
                              org.status === 'ACTIVE'
                                ? 'text-[#F68D2A] hover:bg-[#FEEFE1]'
                                : 'text-[#099F69] hover:bg-[#E6F5F0]'
                            }`}
                          >
                            {org.status === 'ACTIVE' ? (
                              <Ban className="h-4 w-4" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmError('')
                              setConfirmState({ type: 'delete', organizer: org })
                            }}
                            title="Delete organizer"
                            className="rounded-lg p-1.5 text-[#D02241] transition-colors hover:bg-[#F9E2E6]"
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
                  <td colSpan={6} className="py-12 text-center text-sm text-[#77878F]">
                    No organizers match your current filters.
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
            <strong className="text-[#111417]">{meta.total}</strong> total organizers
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

      {viewingOrganizer && (
        <DetailModal
          entity={viewingOrganizer}
          kind="organizer"
          onClose={() => setViewingOrganizer(null)}
        />
      )}

      {formModal && (
        <OrganizerFormModal
          mode={formModal.mode}
          initialData={formModal.organizer}
          onSubmit={handleFormSubmit}
          onClose={() => setFormModal(null)}
        />
      )}

      {confirmState && (
        <ConfirmModal
          title={
            confirmState.type === 'delete'
              ? 'Delete Organizer'
              : confirmState.nextStatus === 'BLOCKED'
                ? 'Block Organizer'
                : 'Unblock Organizer'
          }
          description={
            confirmState.type === 'delete'
              ? `Are you sure you want to permanently delete ${confirmState.organizer.profile?.organizationName || confirmState.organizer.name}? Organizers with existing events cannot be deleted and should be blocked instead.`
              : confirmState.nextStatus === 'BLOCKED'
                ? `Block ${confirmState.organizer.profile?.organizationName || confirmState.organizer.name}? All active sessions will be revoked immediately.`
                : `Restore active access for ${confirmState.organizer.profile?.organizationName || confirmState.organizer.name}?`
          }
          confirmLabel={
            confirmState.type === 'delete'
              ? 'Delete Organizer'
              : confirmState.nextStatus === 'BLOCKED'
                ? 'Block Organizer'
                : 'Unblock Organizer'
          }
          tone={
            confirmState.type === 'delete'
              ? 'danger'
              : confirmState.nextStatus === 'BLOCKED'
                ? 'warning'
                : 'primary'
          }
          error={confirmError}
          isSubmitting={isConfirmSubmitting}
          onConfirm={handleConfirmAction}
          onClose={() => {
            setConfirmState(null)
            setConfirmError('')
          }}
        />
      )}
    </div>
  )
}
