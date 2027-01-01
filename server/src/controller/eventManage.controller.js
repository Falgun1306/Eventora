import {
  approveEvent,
  cancelManagedEvent,
  createManagedEvent,
  deleteManagedEvent,
  getCategoriesList,
  getManagedEventById,
  getVenuesList,
  listManagedEvents,
  rejectEvent,
  submitEventForApproval,
  updateManagedEvent,
  updateManagedEventFeatured,
  updateManagedEventStatus,
} from '../services/eventManage.service.js'
import { sendSuccess } from '../utility/apiResponse.js'

/* ------------------------------ Shared Dropdowns -------------------------- */

export async function listCategories(_req, res) {
  const categories = await getCategoriesList()

  return sendSuccess(res, {
    message: 'Categories fetched successfully',
    data: categories,
  })
}

export async function listVenues(_req, res) {
  const venues = await getVenuesList()

  return sendSuccess(res, {
    message: 'Venues fetched successfully',
    data: venues,
  })
}

/* ------------------------------ Admin Events ------------------------------ */

export async function listAdminEvents(req, res) {
  const { items, meta } = await listManagedEvents(req.validated.query)

  return sendSuccess(res, {
    message: 'Events fetched successfully',
    data: items,
    meta,
  })
}

export async function getAdminEventById(req, res) {
  const event = await getManagedEventById(req.validated.params.id, req.user)

  return sendSuccess(res, {
    message: 'Event fetched successfully',
    data: { event },
  })
}

export async function createAdminEvent(req, res) {
  const event = await createManagedEvent(req.validated.body, req.user)

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Event created successfully',
    data: { event },
  })
}

export async function updateAdminEvent(req, res) {
  const event = await updateManagedEvent(req.validated.params.id, req.validated.body, req.user)

  return sendSuccess(res, {
    message: 'Event updated successfully',
    data: { event },
  })
}

export async function approveAdminEvent(req, res) {
  const event = await approveEvent(req.validated.params.id, req.user.id)

  return sendSuccess(res, {
    message: 'Event approved and published successfully',
    data: { event },
  })
}

export async function rejectAdminEvent(req, res) {
  const event = await rejectEvent(
    req.validated.params.id,
    req.user.id,
    req.validated.body.rejectionReason,
  )

  return sendSuccess(res, {
    message: 'Event rejected successfully',
    data: { event },
  })
}

export async function updateAdminEventStatus(req, res) {
  const event = await updateManagedEventStatus(
    req.validated.params.id,
    req.validated.body.status,
    req.user.id,
    req.validated.body.cancellationReason,
  )

  return sendSuccess(res, {
    message: 'Event status updated successfully',
    data: { event },
  })
}

export async function updateAdminEventFeatured(req, res) {
  const event = await updateManagedEventFeatured(
    req.validated.params.id,
    req.validated.body.isFeatured,
  )

  return sendSuccess(res, {
    message: 'Event featured status updated successfully',
    data: { event },
  })
}

export async function deleteAdminEvent(req, res) {
  const event = await deleteManagedEvent(req.validated.params.id, req.user)

  return sendSuccess(res, {
    message: 'Event deleted successfully',
    data: { event },
  })
}

/* ------------------------------ Organizer Events -------------------------- */

export async function listOrganizerEvents(req, res) {
  const { items, meta } = await listManagedEvents({
    ...req.validated.query,
    organizerId: req.user.id, // always scope to authenticated organizer
  })

  return sendSuccess(res, {
    message: 'Events fetched successfully',
    data: items,
    meta,
  })
}

export async function getOrganizerEventById(req, res) {
  const event = await getManagedEventById(req.validated.params.id, req.user)

  return sendSuccess(res, {
    message: 'Event fetched successfully',
    data: { event },
  })
}

export async function createOrganizerEvent(req, res) {
  const event = await createManagedEvent(req.validated.body, req.user)

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Event draft created successfully',
    data: { event },
  })
}

export async function updateOrganizerEvent(req, res) {
  const event = await updateManagedEvent(req.validated.params.id, req.validated.body, req.user)

  return sendSuccess(res, {
    message: 'Event updated successfully',
    data: { event },
  })
}

export async function submitOrganizerEvent(req, res) {
  const event = await submitEventForApproval(req.validated.params.id, req.user.id)

  return sendSuccess(res, {
    message: 'Event submitted for admin approval',
    data: { event },
  })
}

export async function cancelOrganizerEvent(req, res) {
  const event = await cancelManagedEvent(
    req.validated.params.id,
    req.user,
    req.validated.body?.cancellationReason,
  )

  return sendSuccess(res, {
    message: 'Event cancelled successfully',
    data: { event },
  })
}

export async function deleteOrganizerEvent(req, res) {
  const event = await deleteManagedEvent(req.validated.params.id, req.user)

  return sendSuccess(res, {
    message: 'Event deleted successfully',
    data: { event },
  })
}
