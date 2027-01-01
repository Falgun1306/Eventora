import api from './apiClient.js'

const NULLABLE_UPDATE_FIELDS = new Set([
  'phone',
  'avatarUrl',
  'organizerName',
  'bio',
  'websiteUrl',
  'supportEmail',
  'supportPhone',
  'logoUrl',
])

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  )
}

function cleanCreatePayload(payload = {}) {
  return Object.fromEntries(
    Object.entries(payload).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  )
}

function cleanUpdatePayload(payload = {}) {
  const cleaned = {}

  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined) continue
    if (value === '' && NULLABLE_UPDATE_FIELDS.has(key)) {
      cleaned[key] = null
      continue
    }
    if (value === '') continue
    cleaned[key] = value
  }

  return cleaned
}

/* ------------------------------ Own Admin --------------------------------- */

export async function getAdminProfile({ signal } = {}) {
  const res = await api.get('/admin/me', { signal })
  return res.data?.user ?? null
}

export async function updateAdminProfile(updates = {}) {
  const body = cleanUpdatePayload(updates)
  const res = await api.patch('/admin/me', body)
  return res.data?.user ?? null
}

/* ------------------------------ Users CRUD -------------------------------- */

export async function listAdminUsers(filters = {}, { signal } = {}) {
  const res = await api.get('/admin/users', {
    params: cleanParams(filters),
    signal,
  })
  return {
    items: res.data ?? [],
    meta: res.meta ?? null,
  }
}

export async function getAdminUser(id, { signal } = {}) {
  const res = await api.get(`/admin/users/${id}`, { signal })
  return res.data?.user ?? null
}

export async function createAdminUser(payload = {}) {
  const body = cleanCreatePayload({
    ...payload,
    role: 'ATTENDEE',
  })
  const res = await api.post('/admin/users', body)
  return res.data?.user ?? null
}

export async function updateAdminUser(id, updates = {}) {
  const body = cleanUpdatePayload(updates)
  const res = await api.patch(`/admin/users/${id}`, body)
  return res.data?.user ?? null
}

export async function updateAdminUserStatus(id, status) {
  const res = await api.patch(`/admin/users/${id}/status`, { status })
  return res.data?.user ?? null
}

export async function deleteAdminUser(id) {
  const res = await api.delete(`/admin/users/${id}`)
  return res.data?.user ?? null
}

/* ------------------------------ Organizers CRUD --------------------------- */

export async function listAdminOrganizers(filters = {}, { signal } = {}) {
  const res = await api.get('/admin/organizers', {
    params: cleanParams(filters),
    signal,
  })
  return {
    items: res.data ?? [],
    meta: res.meta ?? null,
  }
}

export async function getAdminOrganizer(id, { signal } = {}) {
  const res = await api.get(`/admin/organizers/${id}`, { signal })
  return res.data?.organizer ?? null
}

export async function createAdminOrganizer(payload = {}) {
  const body = cleanCreatePayload(payload)
  const res = await api.post('/admin/organizers', body)
  return res.data?.organizer ?? null
}

export async function updateAdminOrganizer(id, updates = {}) {
  const body = cleanUpdatePayload(updates)
  const res = await api.patch(`/admin/organizers/${id}`, body)
  return res.data?.organizer ?? null
}

export async function updateAdminOrganizerStatus(id, status) {
  const res = await api.patch(`/admin/organizers/${id}/status`, { status })
  return res.data?.organizer ?? null
}

export async function updateAdminOrganizerVerification(id, isVerified) {
  const res = await api.patch(`/admin/organizers/${id}/verification`, { isVerified })
  return res.data?.organizer ?? null
}

export async function deleteAdminOrganizer(id) {
  const res = await api.delete(`/admin/organizers/${id}`)
  return res.data?.organizer ?? null
}

/* ------------------------------ Events CRUD & Approval -------------------- */

export async function getAdminCategories({ signal } = {}) {
  const res = await api.get('/admin/categories', { signal })
  return res.data ?? []
}

export async function getAdminVenues({ signal } = {}) {
  const res = await api.get('/admin/venues', { signal })
  return res.data ?? []
}

export async function listAdminEvents(filters = {}, { signal } = {}) {
  const res = await api.get('/admin/events', {
    params: cleanParams(filters),
    signal,
  })
  return {
    items: res.data ?? [],
    meta: res.meta ?? null,
  }
}

export async function getAdminEvent(id, { signal } = {}) {
  const res = await api.get(`/admin/events/${id}`, { signal })
  return res.data?.event ?? null
}

export async function createAdminEvent(payload = {}) {
  const res = await api.post('/admin/events', payload)
  return res.data?.event ?? null
}

export async function updateAdminEvent(id, updates = {}) {
  const res = await api.patch(`/admin/events/${id}`, updates)
  return res.data?.event ?? null
}

export async function approveAdminEvent(id) {
  const res = await api.patch(`/admin/events/${id}/approve`)
  return res.data?.event ?? null
}

export async function rejectAdminEvent(id, rejectionReason) {
  const res = await api.patch(`/admin/events/${id}/reject`, { rejectionReason })
  return res.data?.event ?? null
}

export async function updateAdminEventStatus(id, status, cancellationReason) {
  const body = cancellationReason ? { status, cancellationReason } : { status }
  const res = await api.patch(`/admin/events/${id}/status`, body)
  return res.data?.event ?? null
}

export async function updateAdminEventFeatured(id, isFeatured) {
  const res = await api.patch(`/admin/events/${id}/featured`, { isFeatured })
  return res.data?.event ?? null
}

export async function deleteAdminEvent(id) {
  const res = await api.delete(`/admin/events/${id}`)
  return res.data?.event ?? null
}

/* ------------------------------ Overview Stats ---------------------------- */

export async function getAdminOverviewStats({ signal } = {}) {
  const [
    allUsers,
    activeUsers,
    blockedUsers,
    allOrganizers,
    verifiedOrganizers,
    eventsRes,
    pendingEventsRes,
  ] = await Promise.all([
    listAdminUsers({ page: 1, limit: 1 }, { signal }),
    listAdminUsers({ page: 1, limit: 1, status: 'ACTIVE' }, { signal }),
    listAdminUsers({ page: 1, limit: 1, status: 'BLOCKED' }, { signal }),
    listAdminOrganizers({ page: 1, limit: 1 }, { signal }),
    listAdminOrganizers({ page: 1, limit: 1, isVerified: true }, { signal }),
    api.get('/events', { params: { page: 1, limit: 1 }, signal }),
    listAdminEvents({ page: 1, limit: 1, approvalStatus: 'PENDING' }, { signal }),
  ])

  return {
    totalUsers: allUsers.meta?.total ?? 0,
    activeUsers: activeUsers.meta?.total ?? 0,
    blockedUsers: blockedUsers.meta?.total ?? 0,
    totalOrganizers: allOrganizers.meta?.total ?? 0,
    verifiedOrganizers: verifiedOrganizers.meta?.total ?? 0,
    unverifiedOrganizers: Math.max(
      (allOrganizers.meta?.total ?? 0) - (verifiedOrganizers.meta?.total ?? 0),
      0,
    ),
    publishedEvents: eventsRes.meta?.total ?? 0,
    pendingEvents: pendingEventsRes.meta?.total ?? 0,
  }
}
