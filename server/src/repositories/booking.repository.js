import { pool } from '../config/db.js'
import { ApiError } from '../utility/apiError.js'

const BASE_BOOKING_SELECT = `
  SELECT
    b.id,
    b.user_id,
    b.event_id,
    b.booking_reference,
    b.total_amount_paise,
    b.status,
    b.expires_at,
    b.created_at,
    b.updated_at,
    e.title AS event_title,
    e.slug AS event_slug,
    e.banner_url AS event_banner_url,
    e.start_time AS event_start_time,
    e.end_time AS event_end_time,
    e.timezone AS event_timezone,
    e.status AS event_status,
    e.is_featured AS event_is_featured,
    c.id AS category_id,
    c.name AS category_name,
    c.slug AS category_slug,
    v.id AS venue_id,
    v.name AS venue_name,
    v.address_line AS venue_address,
    v.city AS venue_city,
    v.state AS venue_state,
    v.country AS venue_country,
    v.postal_code AS venue_postal_code
  FROM bookings b
  INNER JOIN events e ON e.id = b.event_id
  INNER JOIN categories c ON c.id = e.category_id
  LEFT JOIN venues v ON v.id = e.venue_id
`

function formatBookingItem(row) {
  return {
    id: row.id,
    ticketTypeId: row.ticket_type_id,
    ticketTypeName: row.ticket_type_name,
    quantity: row.quantity,
    unitPricePaise: Number(row.unit_price_paise),
    subtotalPaise: Number(row.subtotal_paise),
  }
}

function formatBooking(row, items = []) {
  if (!row) return null
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    status: row.status,
    totalAmountPaise: Number(row.total_amount_paise),
    isFree: Number(row.total_amount_paise) === 0,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    event: {
      id: row.event_id,
      title: row.event_title,
      slug: row.event_slug,
      bannerUrl: row.event_banner_url,
      startTime: row.event_start_time,
      endTime: row.event_end_time,
      timezone: row.event_timezone,
      status: row.event_status,
      isFeatured: row.event_is_featured,
      isOnline: row.venue_id === null,
      category: {
        id: row.category_id,
        name: row.category_name,
        slug: row.category_slug,
      },
      venue: row.venue_id
        ? {
            id: row.venue_id,
            name: row.venue_name,
            addressLine: row.venue_address,
            city: row.venue_city,
            state: row.venue_state,
            country: row.venue_country,
            postalCode: row.venue_postal_code,
          }
        : null,
    },
    items,
  }
}

async function fetchItemsByBookingIds(bookingIds, client = pool) {
  if (!bookingIds.length) return new Map()

  const result = await client.query(
    `SELECT
       bi.id,
       bi.booking_id,
       bi.ticket_type_id,
       tt.name AS ticket_type_name,
       bi.quantity,
       bi.unit_price_paise,
       bi.subtotal_paise
     FROM booking_items bi
     INNER JOIN ticket_types tt ON tt.id = bi.ticket_type_id
     WHERE bi.booking_id = ANY($1::uuid[])
     ORDER BY tt.price_paise ASC, bi.id ASC`,
    [bookingIds],
  )

  const map = new Map()
  for (const row of result.rows) {
    const list = map.get(row.booking_id) || []
    list.push(formatBookingItem(row))
    map.set(row.booking_id, list)
  }
  return map
}

const BUCKET_CONDITION_MAP = {
  upcoming: `b.status = 'CONFIRMED' AND e.start_time > NOW()`,
  past: `b.status = 'CONFIRMED' AND e.start_time <= NOW()`,
  pending: `b.status = 'PENDING' AND (b.expires_at IS NULL OR b.expires_at > NOW())`,
  cancelled: `b.status IN ('CANCELLED', 'EXPIRED')`,
  all: `TRUE`,
}

export async function expireStalePendingBookings({ userId } = {}) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const params = []
    let userClause = ''
    if (userId) {
      params.push(userId)
      userClause = `AND user_id = $${params.length}`
    }

    const expiredResult = await client.query(
      `UPDATE bookings
       SET status = 'EXPIRED', updated_at = NOW()
       WHERE status = 'PENDING'
         AND expires_at IS NOT NULL
         AND expires_at <= NOW()
         ${userClause}
       RETURNING id`,
      params,
    )

    if (expiredResult.rowCount > 0) {
      const expiredIds = expiredResult.rows.map((r) => r.id)
      await client.query(
        `UPDATE ticket_types tt
         SET available_quantity = tt.available_quantity + bi.qty
         FROM (
           SELECT ticket_type_id, SUM(quantity)::int AS qty
           FROM booking_items
           WHERE booking_id = ANY($1::uuid[])
           GROUP BY ticket_type_id
         ) bi
         WHERE tt.id = bi.ticket_type_id`,
        [expiredIds],
      )
    }

    await client.query('COMMIT')
    return expiredResult.rowCount
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function getUserDashboardSummary(userId, client = pool) {
  const result = await client.query(
    `SELECT
       COUNT(*) FILTER (
         WHERE b.status = 'CONFIRMED' AND e.start_time > NOW()
       )::int AS upcoming_count,
       COUNT(*) FILTER (
         WHERE b.status = 'PENDING' AND (b.expires_at IS NULL OR b.expires_at > NOW())
       )::int AS pending_count,
       COALESCE(SUM(bi.qty) FILTER (WHERE b.status = 'CONFIRMED'), 0)::int AS total_tickets_booked,
       COALESCE(SUM(b.total_amount_paise) FILTER (WHERE b.status = 'CONFIRMED'), 0)::bigint AS total_spent_paise
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     LEFT JOIN (
       SELECT booking_id, SUM(quantity)::int AS qty
       FROM booking_items
       GROUP BY booking_id
     ) bi ON bi.booking_id = b.id
     WHERE b.user_id = $1`,
    [userId],
  )

  const row = result.rows[0]
  return {
    upcomingCount: row.upcoming_count,
    pendingCount: row.pending_count,
    totalTicketsBooked: row.total_tickets_booked,
    totalSpentPaise: Number(row.total_spent_paise),
  }
}

export async function findUserBookings(
  { userId, bucket = 'upcoming', page = 1, limit = 10 } = {},
  client = pool,
) {
  const bucketCondition = BUCKET_CONDITION_MAP[bucket] || BUCKET_CONDITION_MAP.upcoming
  const whereClause = `WHERE b.user_id = $1 AND ${bucketCondition}`

  const countResult = await client.query(
    `SELECT COUNT(*)::int AS total
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     ${whereClause}`,
    [userId],
  )
  const total = countResult.rows[0].total

  const orderBy =
    bucket === 'upcoming' || bucket === 'pending'
      ? 'e.start_time ASC, b.created_at DESC'
      : 'b.created_at DESC'

  const offset = (page - 1) * limit
  const rowsResult = await client.query(
    `${BASE_BOOKING_SELECT}
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset],
  )

  const bookingIds = rowsResult.rows.map((r) => r.id)
  const itemsMap = await fetchItemsByBookingIds(bookingIds, client)

  return {
    items: rowsResult.rows.map((row) => formatBooking(row, itemsMap.get(row.id) || [])),
    total,
  }
}

export async function findUserBookingByReference(userId, reference, client = pool) {
  const result = await client.query(
    `${BASE_BOOKING_SELECT}
     WHERE b.user_id = $1 AND b.booking_reference = $2
     LIMIT 1`,
    [userId, reference],
  )

  const row = result.rows[0]
  if (!row) return null

  const itemsMap = await fetchItemsByBookingIds([row.id], client)
  return formatBooking(row, itemsMap.get(row.id) || [])
}

export async function createBookingWithTransaction({
  userId,
  eventId,
  items,
  bookingReference,
  status = 'CONFIRMED',
  expiresAt = null,
}) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // 1. Verify event exists, is published, and has not started yet
    const eventResult = await client.query(
      `SELECT id, status, start_time
       FROM events
       WHERE id = $1
       LIMIT 1`,
      [eventId],
    )

    const eventRow = eventResult.rows[0]
    if (!eventRow || eventRow.status !== 'PUBLISHED') {
      throw new ApiError(404, 'Event not found', 'EVENT_NOT_FOUND')
    }
    if (new Date(eventRow.start_time) <= new Date()) {
      throw new ApiError(400, 'Booking is closed for this event', 'EVENT_ALREADY_STARTED')
    }

    // 2. Lock selected ticket_types in deterministic UUID order (prevents deadlocks & overselling)
    const ticketTypeIds = [...items.map((item) => item.ticketTypeId)].sort()
    const ticketsResult = await client.query(
      `SELECT
         id,
         event_id,
         name,
         price_paise,
         available_quantity,
         sale_start,
         sale_end
       FROM ticket_types
       WHERE event_id = $1 AND id = ANY($2::uuid[])
       ORDER BY id ASC
       FOR UPDATE`,
      [eventId, ticketTypeIds],
    )

    if (ticketsResult.rowCount !== ticketTypeIds.length) {
      throw new ApiError(
        400,
        'One or more selected ticket types do not belong to this event',
        'INVALID_TICKET_TYPE',
      )
    }

    const ticketById = new Map(ticketsResult.rows.map((row) => [row.id, row]))
    const now = new Date()
    let totalAmountPaise = 0
    const preparedItems = []

    for (const item of items) {
      const ticket = ticketById.get(item.ticketTypeId)
      const saleStart = new Date(ticket.sale_start)
      const saleEnd = new Date(ticket.sale_end)

      if (now < saleStart) {
        throw new ApiError(
          400,
          `Sales for "${ticket.name}" have not started yet`,
          'TICKET_SALE_NOT_STARTED',
        )
      }
      if (now > saleEnd) {
        throw new ApiError(
          400,
          `Sales for "${ticket.name}" have ended`,
          'TICKET_SALE_ENDED',
        )
      }
      if (ticket.available_quantity < item.quantity) {
        throw new ApiError(
          409,
          `Only ${ticket.available_quantity} ticket(s) left for "${ticket.name}"`,
          'INSUFFICIENT_TICKETS',
        )
      }

      const unitPricePaise = Number(ticket.price_paise)
      const subtotalPaise = unitPricePaise * item.quantity
      totalAmountPaise += subtotalPaise

      preparedItems.push({
        ticketTypeId: ticket.id,
        quantity: item.quantity,
        unitPricePaise,
        subtotalPaise,
      })
    }

    // 3. Decrement ticket availability atomically
    for (const item of preparedItems) {
      await client.query(
        `UPDATE ticket_types
         SET available_quantity = available_quantity - $1
         WHERE id = $2`,
        [item.quantity, item.ticketTypeId],
      )
    }

    // 4. Determine final status (free bookings are always confirmed immediately)
    const finalStatus = totalAmountPaise === 0 ? 'CONFIRMED' : status
    const finalExpiresAt = finalStatus === 'PENDING' ? expiresAt : null

    const bookingInsert = await client.query(
      `INSERT INTO bookings (
         user_id, event_id, booking_reference, total_amount_paise, status, expires_at
       )
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [userId, eventId, bookingReference, totalAmountPaise, finalStatus, finalExpiresAt],
    )
    const bookingId = bookingInsert.rows[0].id

    // 5. Insert booking line items
    for (const item of preparedItems) {
      await client.query(
        `INSERT INTO booking_items (
           booking_id, ticket_type_id, quantity, unit_price_paise, subtotal_paise
         )
         VALUES ($1, $2, $3, $4, $5)`,
        [bookingId, item.ticketTypeId, item.quantity, item.unitPricePaise, item.subtotalPaise],
      )
    }

    const createdBooking = await findUserBookingByReference(userId, bookingReference, client)
    await client.query('COMMIT')
    return createdBooking
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function cancelBookingWithTransaction({ userId, reference }) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const lockResult = await client.query(
      `SELECT
         b.id,
         b.status,
         e.start_time AS event_start_time
       FROM bookings b
       INNER JOIN events e ON e.id = b.event_id
       WHERE b.user_id = $1 AND b.booking_reference = $2
       FOR UPDATE OF b`,
      [userId, reference],
    )

    const bookingRow = lockResult.rows[0]
    if (!bookingRow) {
      throw new ApiError(404, 'Booking not found', 'BOOKING_NOT_FOUND')
    }

    if (bookingRow.status === 'CANCELLED') {
      throw new ApiError(409, 'Booking is already cancelled', 'BOOKING_ALREADY_CANCELLED')
    }
    if (bookingRow.status === 'EXPIRED') {
      throw new ApiError(409, 'Expired bookings cannot be cancelled', 'BOOKING_EXPIRED')
    }
    if (new Date(bookingRow.event_start_time) <= new Date()) {
      throw new ApiError(
        400,
        'Bookings cannot be cancelled after the event has started',
        'EVENT_ALREADY_STARTED',
      )
    }

    await client.query(
      `UPDATE bookings
       SET status = 'CANCELLED', expires_at = NULL, updated_at = NOW()
       WHERE id = $1`,
      [bookingRow.id],
    )

    await client.query(
      `UPDATE ticket_types tt
       SET available_quantity = tt.available_quantity + bi.qty
       FROM (
         SELECT ticket_type_id, SUM(quantity)::int AS qty
         FROM booking_items
         WHERE booking_id = $1
         GROUP BY ticket_type_id
       ) bi
       WHERE tt.id = bi.ticket_type_id`,
      [bookingRow.id],
    )

    const updatedBooking = await findUserBookingByReference(userId, reference, client)
    await client.query('COMMIT')
    return updatedBooking
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
