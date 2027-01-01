import { pool } from '../config/db.js'
import { findAllCategories, findCategoryById } from '../repositories/category.repository.js'
import {
  countBookingItemsForTicketType,
  deleteEventById,
  deleteTicketTypeById,
  findEventByIdForManagement,
  findEventBySlugBasic,
  findTicketTypesByEventId,
  insertEvent,
  insertTicketType,
  listEventsForManagement,
  replaceEventSchedule,
  replaceEventSpeakers,
  updateEventById,
  updateTicketTypeById,
} from '../repositories/event.repository.js'
import { findOrganizerById } from '../repositories/organizer.repository.js'
import { createVenue, findVenueById, listVenues } from '../repositories/venue.repository.js'
import { ApiError } from '../utility/apiError.js'

function buildPaginationMeta({ total, page, limit }) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  }
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 220)
}

function mapDbError(error, contextMessage) {
  if (error?.code === '23505') {
    if (error.constraint === 'events_slug_key') {
      return new ApiError(409, 'An event with this slug already exists', 'SLUG_ALREADY_EXISTS')
    }
    if (error.constraint === 'uq_ticket_types_event_name') {
      return new ApiError(409, 'Duplicate ticket type name for this event', 'DUPLICATE_TICKET_NAME')
    }
    if (error.constraint === 'uq_event_speakers_event_name') {
      return new ApiError(409, 'Duplicate speaker name for this event', 'DUPLICATE_SPEAKER_NAME')
    }
    return new ApiError(409, 'A record with the provided value already exists', 'CONFLICT')
  }

  if (error?.code === '23503') {
    return new ApiError(
      409,
      contextMessage || 'Cannot complete action because this record is referenced by bookings',
      'FOREIGN_KEY_CONFLICT',
    )
  }

  return error
}

async function generateUniqueSlug(title, providedSlug, excludeEventId = null, client = pool) {
  if (providedSlug) {
    const existing = await findEventBySlugBasic(providedSlug, client)
    if (existing && existing.id !== excludeEventId) {
      throw new ApiError(409, 'An event with this slug already exists', 'SLUG_ALREADY_EXISTS')
    }
    return providedSlug
  }

  const base = slugify(title) || 'event'
  let candidate = base
  let suffix = 2

  while (true) {
    const existing = await findEventBySlugBasic(candidate, client)
    if (!existing || existing.id === excludeEventId) {
      return candidate
    }
    candidate = `${base}-${suffix}`
    suffix += 1
  }
}

async function ensureCategoryExists(categoryId, client = pool) {
  const category = await findCategoryById(categoryId, client)
  if (!category) {
    throw new ApiError(404, 'Selected category not found', 'CATEGORY_NOT_FOUND')
  }
  return category
}

async function ensureOrganizerExists(organizerId, client = pool) {
  const organizer = await findOrganizerById(organizerId, client)
  if (!organizer) {
    throw new ApiError(404, 'Selected organizer not found', 'ORGANIZER_NOT_FOUND')
  }
  if (organizer.status !== 'ACTIVE') {
    throw new ApiError(400, 'Cannot assign event to a blocked organizer', 'ORGANIZER_BLOCKED')
  }
  return organizer
}

async function resolveVenueId({ isOnline, venueId, newVenue }, client = pool) {
  if (isOnline === true) {
    return null
  }
  if (venueId) {
    const venue = await findVenueById(venueId, client)
    if (!venue) {
      throw new ApiError(404, 'Selected venue not found', 'VENUE_NOT_FOUND')
    }
    return venue.id
  }
  if (newVenue) {
    const created = await createVenue(newVenue, client)
    return created.id
  }
  return undefined
}

async function ensureEventAccessible(eventId, actor, client = pool) {
  const event = await findEventByIdForManagement(eventId, client)
  if (!event) {
    throw new ApiError(404, 'Event not found', 'EVENT_NOT_FOUND')
  }
  if (actor.role === 'ORGANIZER' && event.organizerId !== actor.id) {
    throw new ApiError(403, 'You do not have permission to manage this event', 'FORBIDDEN')
  }
  return event
}

async function syncTicketTypes(eventId, incomingTickets, client) {
  const existingTickets = await findTicketTypesByEventId(eventId, client)
  const existingById = new Map(existingTickets.map((t) => [t.id, t]))
  const keptIds = new Set()

  for (const ticket of incomingTickets) {
    if (ticket.id) {
      const existing = existingById.get(ticket.id)
      if (!existing) {
        throw new ApiError(
          400,
          `Ticket type "${ticket.name}" does not belong to this event`,
          'INVALID_TICKET_TYPE',
        )
      }
      const soldQuantity = existing.totalQuantity - existing.availableQuantity
      if (ticket.totalQuantity < soldQuantity) {
        throw new ApiError(
          409,
          `Cannot reduce "${ticket.name}" quantity below ${soldQuantity} already booked tickets`,
          'TICKET_QUANTITY_TOO_LOW',
        )
      }
      await updateTicketTypeById(
        ticket.id,
        {
          name: ticket.name,
          description: ticket.description ?? null,
          pricePaise: ticket.pricePaise,
          totalQuantity: ticket.totalQuantity,
          availableQuantity: ticket.totalQuantity - soldQuantity,
          saleStart: new Date(ticket.saleStart),
          saleEnd: new Date(ticket.saleEnd),
        },
        client,
      )
      keptIds.add(ticket.id)
    } else {
      await insertTicketType(
        eventId,
        {
          name: ticket.name,
          description: ticket.description ?? null,
          pricePaise: ticket.pricePaise,
          totalQuantity: ticket.totalQuantity,
          availableQuantity: ticket.totalQuantity,
          saleStart: new Date(ticket.saleStart),
          saleEnd: new Date(ticket.saleEnd),
        },
        client,
      )
    }
  }

  for (const existing of existingTickets) {
    if (keptIds.has(existing.id)) continue
    const bookedCount = await countBookingItemsForTicketType(existing.id, client)
    if (bookedCount > 0) {
      throw new ApiError(
        409,
        `Cannot remove ticket type "${existing.name}" because it already has bookings`,
        'TICKET_TYPE_IN_USE',
      )
    }
    await deleteTicketTypeById(existing.id, client)
  }
}

/* -------------------------------------------------------------------------- */
/*  Dropdown helpers                                                          */
/* -------------------------------------------------------------------------- */

export async function getCategoriesList() {
  return findAllCategories()
}

export async function getVenuesList() {
  return listVenues()
}

/* -------------------------------------------------------------------------- */
/*  Core CRUD (shared by Admin & Organizer)                                   */
/* -------------------------------------------------------------------------- */

export async function listManagedEvents({
  page = 1,
  limit = 10,
  search,
  status,
  approvalStatus,
  categoryId,
  organizerId,
  isFeatured,
}) {
  const offset = (page - 1) * limit
  const { items, total } = await listEventsForManagement({
    organizerId,
    status,
    approvalStatus,
    categoryId,
    isFeatured,
    search,
    limit,
    offset,
  })

  return {
    items,
    meta: buildPaginationMeta({ total, page, limit }),
  }
}

export async function getManagedEventById(eventId, actor) {
  return ensureEventAccessible(eventId, actor)
}

export async function createManagedEvent(payload, actor) {
  const isAdmin = actor.role === 'ADMIN'
  const organizerId = isAdmin ? payload.organizerId : actor.id
  const targetStatus = isAdmin ? payload.status || 'DRAFT' : 'DRAFT'
  const isPublishedNow = isAdmin && targetStatus === 'PUBLISHED'
  const now = new Date()

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    await ensureCategoryExists(payload.categoryId, client)
    if (isAdmin) {
      await ensureOrganizerExists(organizerId, client)
    }

    const slug = await generateUniqueSlug(payload.title, payload.slug, null, client)
    const venueId = await resolveVenueId(
      {
        isOnline: payload.isOnline,
        venueId: payload.venueId,
        newVenue: payload.newVenue,
      },
      client,
    )

    const inserted = await insertEvent(
      {
        organizerId,
        categoryId: payload.categoryId,
        venueId: venueId ?? null,
        title: payload.title,
        slug,
        description: payload.description,
        highlights: payload.highlights || [],
        bannerUrl: payload.bannerUrl ?? null,
        startTime: new Date(payload.startTime),
        endTime: new Date(payload.endTime),
        timezone: payload.timezone || 'Asia/Kolkata',
        capacity: payload.capacity,
        status: targetStatus,
        isFeatured: isAdmin ? Boolean(payload.isFeatured) : false,
        approvalStatus: isPublishedNow ? 'APPROVED' : 'NOT_SUBMITTED',
        reviewedBy: isPublishedNow ? actor.id : null,
        reviewedAt: isPublishedNow ? now : null,
        publishedAt: isPublishedNow ? now : null,
      },
      client,
    )

    for (const ticket of payload.ticketTypes) {
      await insertTicketType(
        inserted.id,
        {
          name: ticket.name,
          description: ticket.description ?? null,
          pricePaise: ticket.pricePaise,
          totalQuantity: ticket.totalQuantity,
          availableQuantity: ticket.totalQuantity,
          saleStart: new Date(ticket.saleStart),
          saleEnd: new Date(ticket.saleEnd),
        },
        client,
      )
    }

    if (payload.speakers?.length > 0) {
      await replaceEventSpeakers(inserted.id, payload.speakers, client)
    }

    if (payload.schedule?.length > 0) {
      await replaceEventSchedule(inserted.id, payload.schedule, client)
    }

    const created = await findEventByIdForManagement(inserted.id, client)
    await client.query('COMMIT')
    return created
  } catch (error) {
    await client.query('ROLLBACK')
    throw mapDbError(error)
  } finally {
    client.release()
  }
}

export async function updateManagedEvent(eventId, payload, actor) {
  const isAdmin = actor.role === 'ADMIN'
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const existing = await ensureEventAccessible(eventId, actor, client)

    if (payload.categoryId !== undefined) {
      await ensureCategoryExists(payload.categoryId, client)
    }
    if (isAdmin && payload.organizerId !== undefined) {
      await ensureOrganizerExists(payload.organizerId, client)
    }

    const nextStart = payload.startTime ? new Date(payload.startTime) : new Date(existing.startTime)
    const nextEnd = payload.endTime ? new Date(payload.endTime) : new Date(existing.endTime)
    if (nextEnd.getTime() <= nextStart.getTime()) {
      throw new ApiError(400, 'End time must be after start time', 'INVALID_DATE_RANGE')
    }

    let nextSlug
    if (payload.slug !== undefined) {
      nextSlug = await generateUniqueSlug(payload.title || existing.title, payload.slug, eventId, client)
    }

    const nextVenueId = await resolveVenueId(
      {
        isOnline: payload.isOnline,
        venueId: payload.venueId,
        newVenue: payload.newVenue,
      },
      client,
    )

    const updates = {
      categoryId: payload.categoryId,
      venueId: nextVenueId,
      title: payload.title,
      slug: nextSlug,
      description: payload.description,
      highlights: payload.highlights,
      bannerUrl: payload.bannerUrl,
      startTime: payload.startTime ? nextStart : undefined,
      endTime: payload.endTime ? nextEnd : undefined,
      timezone: payload.timezone,
      capacity: payload.capacity,
    }

    if (isAdmin) {
      updates.organizerId = payload.organizerId
      updates.isFeatured = payload.isFeatured
      updates.status = payload.status
      updates.cancellationReason = payload.cancellationReason

      if (payload.status === 'PUBLISHED') {
        updates.approvalStatus = 'APPROVED'
        updates.reviewedBy = actor.id
        updates.reviewedAt = new Date()
        updates.publishedAt = existing.publishedAt || new Date()
        updates.rejectionReason = null
      }
    }

    await updateEventById(eventId, updates, client)

    if (payload.ticketTypes !== undefined) {
      await syncTicketTypes(eventId, payload.ticketTypes, client)
    }
    if (payload.speakers !== undefined) {
      await replaceEventSpeakers(eventId, payload.speakers, client)
    }
    if (payload.schedule !== undefined) {
      await replaceEventSchedule(eventId, payload.schedule, client)
    }

    const updated = await findEventByIdForManagement(eventId, client)
    await client.query('COMMIT')
    return updated
  } catch (error) {
    await client.query('ROLLBACK')
    throw mapDbError(error)
  } finally {
    client.release()
  }
}

export async function deleteManagedEvent(eventId, actor) {
  await ensureEventAccessible(eventId, actor)

  try {
    return await deleteEventById(eventId)
  } catch (error) {
    throw mapDbError(
      error,
      'Cannot delete event with existing bookings. Cancel the event instead.',
    )
  }
}

/* -------------------------------------------------------------------------- */
/*  Approval & Status Workflow                                                */
/* -------------------------------------------------------------------------- */

export async function submitEventForApproval(eventId, organizerId) {
  const existing = await ensureEventAccessible(eventId, { id: organizerId, role: 'ORGANIZER' })

  if (existing.status === 'CANCELLED' || existing.status === 'COMPLETED') {
    throw new ApiError(
      400,
      'Cancelled or completed events cannot be submitted for approval',
      'INVALID_EVENT_STATE',
    )
  }
  if (existing.approvalStatus === 'APPROVED' && existing.status === 'PUBLISHED') {
    throw new ApiError(400, 'This event is already approved and published', 'ALREADY_APPROVED')
  }
  if (existing.approvalStatus === 'PENDING') {
    throw new ApiError(400, 'This event is already pending admin review', 'ALREADY_PENDING')
  }
  if (!existing.ticketTypes || existing.ticketTypes.length === 0) {
    throw new ApiError(
      400,
      'Add at least one ticket type before submitting for approval',
      'TICKETS_REQUIRED',
    )
  }

  await updateEventById(eventId, {
    approvalStatus: 'PENDING',
    submittedAt: new Date(),
    rejectionReason: null,
  })
  return findEventByIdForManagement(eventId)
}

export async function approveEvent(eventId, adminId) {
  const existing = await findEventByIdForManagement(eventId)
  if (!existing) {
    throw new ApiError(404, 'Event not found', 'EVENT_NOT_FOUND')
  }
  if (existing.status === 'CANCELLED' || existing.status === 'COMPLETED') {
    throw new ApiError(
      400,
      'Cancelled or completed events cannot be approved',
      'INVALID_EVENT_STATE',
    )
  }

  const now = new Date()
  await updateEventById(eventId, {
    approvalStatus: 'APPROVED',
    status: 'PUBLISHED',
    reviewedBy: adminId,
    reviewedAt: now,
    publishedAt: existing.publishedAt || now,
    rejectionReason: null,
  })
  return findEventByIdForManagement(eventId)
}

export async function rejectEvent(eventId, adminId, rejectionReason) {
  const existing = await findEventByIdForManagement(eventId)
  if (!existing) {
    throw new ApiError(404, 'Event not found', 'EVENT_NOT_FOUND')
  }
  if (existing.status === 'CANCELLED' || existing.status === 'COMPLETED') {
    throw new ApiError(
      400,
      'Cancelled or completed events cannot be rejected',
      'INVALID_EVENT_STATE',
    )
  }

  await updateEventById(eventId, {
    approvalStatus: 'REJECTED',
    status: 'DRAFT',
    reviewedBy: adminId,
    reviewedAt: new Date(),
    rejectionReason,
  })
  return findEventByIdForManagement(eventId)
}

export async function cancelManagedEvent(eventId, actor, cancellationReason) {
  const existing = await ensureEventAccessible(eventId, actor)
  if (existing.status === 'COMPLETED') {
    throw new ApiError(400, 'Completed events cannot be cancelled', 'INVALID_EVENT_STATE')
  }

  await updateEventById(eventId, {
    status: 'CANCELLED',
    cancellationReason: cancellationReason || null,
  })
  return findEventByIdForManagement(eventId)
}

export async function updateManagedEventStatus(eventId, status, adminId, cancellationReason) {
  const existing = await findEventByIdForManagement(eventId)
  if (!existing) {
    throw new ApiError(404, 'Event not found', 'EVENT_NOT_FOUND')
  }

  const updates = { status }
  if (status === 'PUBLISHED') {
    const now = new Date()
    updates.approvalStatus = 'APPROVED'
    updates.reviewedBy = adminId
    updates.reviewedAt = now
    updates.publishedAt = existing.publishedAt || now
    updates.rejectionReason = null
  } else if (status === 'CANCELLED') {
    updates.cancellationReason = cancellationReason ?? existing.cancellationReason ?? null
  }

  await updateEventById(eventId, updates)
  return findEventByIdForManagement(eventId)
}

export async function updateManagedEventFeatured(eventId, isFeatured) {
  const existing = await findEventByIdForManagement(eventId)
  if (!existing) {
    throw new ApiError(404, 'Event not found', 'EVENT_NOT_FOUND')
  }

  await updateEventById(eventId, { isFeatured })
  return findEventByIdForManagement(eventId)
}
