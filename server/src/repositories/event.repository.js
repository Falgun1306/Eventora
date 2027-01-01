import { pool } from '../config/db.js'

const TICKET_STATS_JOIN = `
  LEFT JOIN (
    SELECT
      event_id,
      MIN(price_paise) AS min_price_paise,
      MAX(price_paise) AS max_price_paise,
      SUM(total_quantity) AS total_tickets,
      SUM(available_quantity) AS available_tickets,
      SUM(total_quantity - available_quantity) AS sold_tickets
    FROM ticket_types
    GROUP BY event_id
  ) ts ON ts.event_id = e.id
`

const CORE_EVENT_COLUMNS = `
  e.id,
  e.title,
  e.slug,
  e.description,
  e.highlights,
  e.banner_url,
  e.start_time,
  e.end_time,
  e.timezone,
  e.capacity,
  e.status,
  e.is_featured,
  e.created_at,
  e.updated_at,
  c.id AS category_id,
  c.name AS category_name,
  c.slug AS category_slug,
  v.id AS venue_id,
  v.name AS venue_name,
  v.address_line AS venue_address,
  v.city AS venue_city,
  v.state AS venue_state,
  v.country AS venue_country,
  v.postal_code AS venue_postal_code,
  COALESCE(ts.min_price_paise, 0)::bigint AS min_price_paise,
  COALESCE(ts.max_price_paise, 0)::bigint AS max_price_paise,
  COALESCE(ts.total_tickets, 0)::int AS total_tickets,
  COALESCE(ts.available_tickets, 0)::int AS available_tickets,
  COALESCE(ts.sold_tickets, 0)::int AS sold_tickets
`

const BASE_EVENT_SELECT = `
  SELECT
    ${CORE_EVENT_COLUMNS},
    COALESCE(bs.recent_bookings, 0)::int AS recent_bookings
  FROM events e
  INNER JOIN categories c ON c.id = e.category_id
  LEFT JOIN venues v ON v.id = e.venue_id
  ${TICKET_STATS_JOIN}
  LEFT JOIN (
    SELECT
      event_id,
      COUNT(*) AS recent_bookings
    FROM bookings
    WHERE status IN ('CONFIRMED', 'PENDING')
      AND created_at >= NOW() - INTERVAL '30 days'
    GROUP BY event_id
  ) bs ON bs.event_id = e.id
`

const MANAGEMENT_EVENT_SELECT = `
  SELECT
    ${CORE_EVENT_COLUMNS},
    e.organizer_id,
    e.approval_status,
    e.submitted_at,
    e.reviewed_by,
    e.reviewed_at,
    e.rejection_reason,
    e.published_at,
    e.cancellation_reason,
    u.name AS organizer_user_name,
    u.username AS organizer_username,
    u.email AS organizer_email,
    u.avatar_url AS organizer_avatar_url,
    op.organizer_name AS organizer_display_name,
    op.organization_name AS organizer_org_name,
    op.slug AS organizer_slug,
    op.logo_url AS organizer_logo_url,
    op.is_verified AS organizer_is_verified,
    COALESCE(bs.booking_count, 0)::int AS booking_count
  FROM events e
  INNER JOIN categories c ON c.id = e.category_id
  INNER JOIN users u ON u.id = e.organizer_id
  LEFT JOIN organizer_profiles op ON op.user_id = u.id
  LEFT JOIN venues v ON v.id = e.venue_id
  ${TICKET_STATS_JOIN}
  LEFT JOIN (
    SELECT
      event_id,
      COUNT(*) AS booking_count
    FROM bookings
    GROUP BY event_id
  ) bs ON bs.event_id = e.id
`

function formatCoreEvent(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    bannerUrl: row.banner_url,
    startTime: row.start_time,
    endTime: row.end_time,
    timezone: row.timezone,
    capacity: row.capacity,
    status: row.status,
    isFeatured: row.is_featured,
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
    pricing: {
      minPricePaise: Number(row.min_price_paise),
      maxPricePaise: Number(row.max_price_paise),
      isFree: Number(row.min_price_paise) === 0,
    },
    availability: {
      totalTickets: row.total_tickets,
      availableTickets: row.available_tickets,
      soldTickets: row.sold_tickets,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function formatEvent(row) {
  if (!row) return null
  return {
    ...formatCoreEvent(row),
    recentBookings: row.recent_bookings,
  }
}

function formatManagedEvent(row) {
  if (!row) return null
  return {
    ...formatCoreEvent(row),
    organizerId: row.organizer_id,
    approvalStatus: row.approval_status,
    submittedAt: row.submitted_at,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    rejectionReason: row.rejection_reason,
    publishedAt: row.published_at,
    cancellationReason: row.cancellation_reason,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_user_name,
      username: row.organizer_username,
      email: row.organizer_email,
      avatarUrl: row.organizer_avatar_url,
      organizerName: row.organizer_display_name || row.organizer_user_name,
      organizationName: row.organizer_org_name || row.organizer_user_name,
      slug: row.organizer_slug || null,
      logoUrl: row.organizer_logo_url || null,
      isVerified: Boolean(row.organizer_is_verified),
    },
    bookingCount: row.booking_count,
  }
}

function formatTicketType(row) {
  if (!row) return null
  const pricePaise = Number(row.price_paise)
  return {
    id: row.id,
    name: row.name,
    description: row.description || null,
    pricePaise,
    isFree: pricePaise === 0,
    totalQuantity: row.total_quantity,
    availableQuantity: row.available_quantity,
    soldQuantity: row.total_quantity - row.available_quantity,
    isSoldOut: row.available_quantity === 0,
    saleStart: row.sale_start,
    saleEnd: row.sale_end,
  }
}

function formatSpeaker(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    title: row.title,
    company: row.company,
    bio: row.bio,
    avatarUrl: row.avatar_url,
    sortOrder: row.sort_order,
  }
}

function formatScheduleItem(row) {
  if (!row) return null
  return {
    id: row.id,
    startTime: row.start_time ? String(row.start_time).slice(0, 5) : null,
    endTime: row.end_time ? String(row.end_time).slice(0, 5) : null,
    title: row.title,
    description: row.description || null,
    sortOrder: row.sort_order,
  }
}

async function fetchEventChildren(eventId, client = pool) {
  const [ticketTypesResult, speakersResult, scheduleResult] = await Promise.all([
    client.query(
      `SELECT
         id,
         name,
         description,
         price_paise,
         total_quantity,
         available_quantity,
         sale_start,
         sale_end
       FROM ticket_types
       WHERE event_id = $1
       ORDER BY price_paise ASC, sale_start ASC`,
      [eventId],
    ),
    client.query(
      `SELECT
         id,
         name,
         title,
         company,
         bio,
         avatar_url,
         sort_order
       FROM event_speakers
       WHERE event_id = $1
       ORDER BY sort_order ASC, name ASC`,
      [eventId],
    ),
    client.query(
      `SELECT
         id,
         start_time,
         end_time,
         title,
         description,
         sort_order
       FROM event_schedule_items
       WHERE event_id = $1
       ORDER BY sort_order ASC, start_time ASC`,
      [eventId],
    ),
  ])

  return {
    ticketTypes: ticketTypesResult.rows.map(formatTicketType),
    speakers: speakersResult.rows.map(formatSpeaker),
    schedule: scheduleResult.rows.map(formatScheduleItem),
  }
}

/* -------------------------------------------------------------------------- */
/*  Public Event Queries                                                      */
/* -------------------------------------------------------------------------- */

const SORT_CLAUSE_MAP = {
  soonest: 'e.start_time ASC',
  trending: 'COALESCE(bs.recent_bookings, 0) DESC, COALESCE(ts.sold_tickets, 0) DESC, e.start_time ASC',
  price_asc: 'ts.min_price_paise ASC NULLS LAST, e.start_time ASC',
  price_desc: 'ts.min_price_paise DESC NULLS LAST, e.start_time ASC',
}

async function queryPublicSection({ city, limit = 4, featuredOnly = false, orderBy = 'e.start_time ASC' }, client = pool) {
  const conditions = [`e.status = 'PUBLISHED'`, `e.start_time > NOW()`]
  const values = []

  if (featuredOnly) {
    conditions.push(`e.is_featured = TRUE`)
  }
  if (city) {
    values.push(city)
    conditions.push(`LOWER(v.city) = LOWER($${values.length})`)
  }

  values.push(limit)
  const result = await client.query(
    `${BASE_EVENT_SELECT}
     WHERE ${conditions.join(' AND ')}
     ORDER BY ${orderBy}
     LIMIT $${values.length}`,
    values,
  )
  return result.rows.map(formatEvent)
}

export function findFeaturedEvents({ city, limit = 4 } = {}, client = pool) {
  return queryPublicSection({ city, limit, featuredOnly: true }, client)
}

export function findTrendingEvents({ city, limit = 4 } = {}, client = pool) {
  return queryPublicSection({ city, limit, orderBy: SORT_CLAUSE_MAP.trending }, client)
}

export function findUpcomingEvents({ city, limit = 4 } = {}, client = pool) {
  return queryPublicSection({ city, limit }, client)
}

export async function findAvailableCities(client = pool) {
  const result = await client.query(
    `SELECT
       v.city,
       COUNT(e.id)::int AS event_count
     FROM venues v
     INNER JOIN events e ON e.venue_id = v.id
     WHERE e.status = 'PUBLISHED' AND e.start_time > NOW()
     GROUP BY v.city
     ORDER BY v.city ASC`,
  )
  return result.rows.map((row) => ({
    city: row.city,
    eventCount: row.event_count,
  }))
}

export async function findPublishedEvents(
  { q, category, city, date, online, page = 1, limit = 12, sort = 'soonest' } = {},
  client = pool,
) {
  const conditions = [`e.status = 'PUBLISHED'`, `e.start_time > NOW()`]
  const values = []

  if (q) {
    values.push(`%${q}%`)
    const idx = values.length
    conditions.push(
      `(e.title ILIKE $${idx} OR e.description ILIKE $${idx} OR c.name ILIKE $${idx} OR v.name ILIKE $${idx} OR v.city ILIKE $${idx})`,
    )
  }
  if (category) {
    values.push(category)
    conditions.push(`c.slug = $${values.length}`)
  }
  if (city) {
    values.push(city)
    conditions.push(`LOWER(v.city) = LOWER($${values.length})`)
  }
  if (date) {
    values.push(date)
    conditions.push(`(e.start_time AT TIME ZONE e.timezone)::date = $${values.length}::date`)
  }
  if (online === true) {
    conditions.push(`e.venue_id IS NULL`)
  } else if (online === false) {
    conditions.push(`e.venue_id IS NOT NULL`)
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`

  const countResult = await client.query(
    `SELECT COUNT(*)::int AS total
     FROM events e
     INNER JOIN categories c ON c.id = e.category_id
     LEFT JOIN venues v ON v.id = e.venue_id
     ${whereClause}`,
    values,
  )
  const total = countResult.rows[0].total

  const orderBy = SORT_CLAUSE_MAP[sort] || SORT_CLAUSE_MAP.soonest
  const offset = (page - 1) * limit
  values.push(limit, offset)

  const rowsResult = await client.query(
    `${BASE_EVENT_SELECT}
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${values.length - 1} OFFSET $${values.length}`,
    values,
  )

  return {
    items: rowsResult.rows.map(formatEvent),
    total,
  }
}

export async function findPublishedEventBySlug(slug, client = pool) {
  const eventResult = await client.query(
    `${BASE_EVENT_SELECT}
     WHERE e.slug = $1 AND e.status IN ('PUBLISHED', 'COMPLETED')
     LIMIT 1`,
    [slug],
  )

  const row = eventResult.rows[0]
  if (!row) return null

  const [organizerResult, children] = await Promise.all([
    client.query(
      `SELECT
         u.id,
         u.name,
         u.username,
         u.avatar_url,
         op.organizer_name,
         op.organization_name,
         op.slug AS organization_slug,
         op.bio AS organization_bio,
         op.website_url,
         op.support_email,
         op.support_phone,
         op.logo_url,
         op.is_verified
       FROM events e
       INNER JOIN users u ON u.id = e.organizer_id
       LEFT JOIN organizer_profiles op ON op.user_id = u.id
       WHERE e.id = $1`,
      [row.id],
    ),
    fetchEventChildren(row.id, client),
  ])

  const organizerRow = organizerResult.rows[0]

  return {
    ...formatEvent(row),
    organizer: organizerRow
      ? {
          id: organizerRow.id,
          name: organizerRow.name,
          username: organizerRow.username,
          avatarUrl: organizerRow.avatar_url,
          organizerName: organizerRow.organizer_name || organizerRow.name,
          organizationName: organizerRow.organization_name || organizerRow.name,
          slug: organizerRow.organization_slug || null,
          bio: organizerRow.organization_bio || null,
          websiteUrl: organizerRow.website_url || null,
          supportEmail: organizerRow.support_email || null,
          supportPhone: organizerRow.support_phone || null,
          logoUrl: organizerRow.logo_url || null,
          isVerified: Boolean(organizerRow.is_verified),
        }
      : null,
    ...children,
  }
}

export async function findRelatedEvents(
  { categoryId, excludeEventId, limit = 4 } = {},
  client = pool,
) {
  const result = await client.query(
    `${BASE_EVENT_SELECT}
     WHERE e.status = 'PUBLISHED'
       AND e.start_time > NOW()
       AND e.category_id = $1
       AND e.id <> $2
     ORDER BY e.start_time ASC
     LIMIT $3`,
    [categoryId, excludeEventId, limit],
  )
  return result.rows.map(formatEvent)
}

/* -------------------------------------------------------------------------- */
/*  Saved Events (Bookmarks)                                                  */
/* -------------------------------------------------------------------------- */

export async function findEventByIdBasic(eventId, client = pool) {
  const result = await client.query(
    `SELECT id, slug, status FROM events WHERE id = $1 LIMIT 1`,
    [eventId],
  )
  return result.rows[0] || null
}

export async function saveEventForUser(userId, eventId, client = pool) {
  await client.query(
    `INSERT INTO saved_events (user_id, event_id)
     VALUES ($1, $2)
     ON CONFLICT (user_id, event_id) DO NOTHING`,
    [userId, eventId],
  )
}

export async function unsaveEventForUser(userId, eventId, client = pool) {
  await client.query(
    `DELETE FROM saved_events WHERE user_id = $1 AND event_id = $2`,
    [userId, eventId],
  )
}

export async function isEventSavedByUser(userId, eventId, client = pool) {
  const result = await client.query(
    `SELECT 1 FROM saved_events WHERE user_id = $1 AND event_id = $2 LIMIT 1`,
    [userId, eventId],
  )
  return result.rowCount > 0
}

export async function listSavedEventsForUser(
  userId,
  { page = 1, limit = 12 } = {},
  client = pool,
) {
  const countResult = await client.query(
    `SELECT COUNT(*)::int AS total
     FROM saved_events se
     INNER JOIN events e ON e.id = se.event_id
     WHERE se.user_id = $1 AND e.status IN ('PUBLISHED', 'COMPLETED')`,
    [userId],
  )
  const total = countResult.rows[0]?.total ?? 0
  const offset = (page - 1) * limit

  const rowsResult = await client.query(
    `${BASE_EVENT_SELECT}
     INNER JOIN saved_events se ON se.event_id = e.id AND se.user_id = $1
     WHERE e.status IN ('PUBLISHED', 'COMPLETED')
     ORDER BY se.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset],
  )

  return {
    items: rowsResult.rows.map(formatEvent),
    total,
  }
}

/* -------------------------------------------------------------------------- */
/*  Management / Admin & Organizer Event Queries                              */
/* -------------------------------------------------------------------------- */

export async function listEventsForManagement(
  {
    organizerId,
    status,
    approvalStatus,
    categoryId,
    isFeatured,
    search,
    limit = 10,
    offset = 0,
  } = {},
  client = pool,
) {
  const conditions = []
  const values = []

  if (organizerId) {
    values.push(organizerId)
    conditions.push(`e.organizer_id = $${values.length}`)
  }
  if (status) {
    values.push(status)
    conditions.push(`e.status = $${values.length}`)
  }
  if (approvalStatus) {
    values.push(approvalStatus)
    conditions.push(`e.approval_status = $${values.length}`)
  }
  if (categoryId) {
    values.push(categoryId)
    conditions.push(`e.category_id = $${values.length}`)
  }
  if (isFeatured !== undefined) {
    values.push(isFeatured)
    conditions.push(`e.is_featured = $${values.length}`)
  }
  if (search) {
    values.push(`%${search}%`)
    const idx = values.length
    conditions.push(`(
      e.title ILIKE $${idx}
      OR e.slug ILIKE $${idx}
      OR c.name ILIKE $${idx}
      OR v.name ILIKE $${idx}
      OR v.city ILIKE $${idx}
      OR u.name ILIKE $${idx}
      OR op.organization_name ILIKE $${idx}
    )`)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const countResult = await client.query(
    `SELECT COUNT(*)::int AS total
     FROM events e
     INNER JOIN categories c ON c.id = e.category_id
     INNER JOIN users u ON u.id = e.organizer_id
     LEFT JOIN organizer_profiles op ON op.user_id = u.id
     LEFT JOIN venues v ON v.id = e.venue_id
     ${whereClause}`,
    values,
  )

  const orderBy =
    approvalStatus === 'PENDING'
      ? 'e.submitted_at ASC NULLS LAST, e.created_at ASC'
      : 'e.created_at DESC, e.id DESC'

  const dataValues = [...values, limit, offset]
  const rowsResult = await client.query(
    `${MANAGEMENT_EVENT_SELECT}
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}`,
    dataValues,
  )

  return {
    items: rowsResult.rows.map(formatManagedEvent),
    total: countResult.rows[0]?.total ?? 0,
  }
}

export async function findEventByIdForManagement(eventId, client = pool) {
  const eventResult = await client.query(
    `${MANAGEMENT_EVENT_SELECT}
     WHERE e.id = $1
     LIMIT 1`,
    [eventId],
  )

  const row = eventResult.rows[0]
  if (!row) return null

  const children = await fetchEventChildren(row.id, client)
  return {
    ...formatManagedEvent(row),
    ...children,
  }
}

export async function findEventBySlugBasic(slug, client = pool) {
  const result = await client.query(
    `SELECT id, slug FROM events WHERE slug = $1 LIMIT 1`,
    [slug],
  )
  return result.rows[0] || null
}

export async function insertEvent(
  {
    organizerId,
    categoryId,
    venueId = null,
    title,
    slug,
    description,
    highlights = [],
    bannerUrl = null,
    startTime,
    endTime,
    timezone = 'Asia/Kolkata',
    capacity,
    status = 'DRAFT',
    isFeatured = false,
    approvalStatus = 'NOT_SUBMITTED',
    submittedAt = null,
    reviewedBy = null,
    reviewedAt = null,
    publishedAt = null,
  },
  client = pool,
) {
  const result = await client.query(
    `INSERT INTO events (
       organizer_id, category_id, venue_id, title, slug, description, highlights,
       banner_url, start_time, end_time, timezone, capacity, status, is_featured,
       approval_status, submitted_at, reviewed_by, reviewed_at, published_at
     )
     VALUES (
       $1, $2, $3, $4, $5, $6, $7,
       $8, $9, $10, $11, $12, $13, $14,
       $15, $16, $17, $18, $19
     )
     RETURNING id`,
    [
      organizerId,
      categoryId,
      venueId,
      title,
      slug,
      description,
      highlights,
      bannerUrl,
      startTime,
      endTime,
      timezone,
      capacity,
      status,
      isFeatured,
      approvalStatus,
      submittedAt,
      reviewedBy,
      reviewedAt,
      publishedAt,
    ],
  )
  return result.rows[0]
}

export async function updateEventById(eventId, updates = {}, client = pool) {
  const setClauses = ['updated_at = NOW()']
  const values = []

  const columnMap = [
    ['organizer_id', updates.organizerId],
    ['category_id', updates.categoryId],
    ['venue_id', updates.venueId],
    ['title', updates.title],
    ['slug', updates.slug],
    ['description', updates.description],
    ['highlights', updates.highlights],
    ['banner_url', updates.bannerUrl],
    ['start_time', updates.startTime],
    ['end_time', updates.endTime],
    ['timezone', updates.timezone],
    ['capacity', updates.capacity],
    ['status', updates.status],
    ['is_featured', updates.isFeatured],
    ['approval_status', updates.approvalStatus],
    ['submitted_at', updates.submittedAt],
    ['reviewed_by', updates.reviewedBy],
    ['reviewed_at', updates.reviewedAt],
    ['rejection_reason', updates.rejectionReason],
    ['published_at', updates.publishedAt],
    ['cancellation_reason', updates.cancellationReason],
  ]

  for (const [column, value] of columnMap) {
    if (value !== undefined) {
      values.push(value)
      setClauses.push(`${column} = $${values.length}`)
    }
  }

  values.push(eventId)
  const result = await client.query(
    `UPDATE events
     SET ${setClauses.join(', ')}
     WHERE id = $${values.length}
     RETURNING id`,
    values,
  )
  return result.rows[0] || null
}

export async function deleteEventById(eventId, client = pool) {
  const result = await client.query(
    `DELETE FROM events WHERE id = $1 RETURNING id, title, slug`,
    [eventId],
  )
  return result.rows[0] || null
}

export async function findTicketTypesByEventId(eventId, client = pool) {
  const result = await client.query(
    `SELECT id, name, description, price_paise, total_quantity, available_quantity, sale_start, sale_end
     FROM ticket_types
     WHERE event_id = $1`,
    [eventId],
  )
  return result.rows.map(formatTicketType)
}

export async function countBookingItemsForTicketType(ticketTypeId, client = pool) {
  const result = await client.query(
    `SELECT COUNT(*)::int AS total FROM booking_items WHERE ticket_type_id = $1`,
    [ticketTypeId],
  )
  return result.rows[0]?.total ?? 0
}

export async function insertTicketType(
  eventId,
  { name, description = null, pricePaise, totalQuantity, availableQuantity, saleStart, saleEnd },
  client = pool,
) {
  const result = await client.query(
    `INSERT INTO ticket_types (
       event_id, name, description, price_paise, total_quantity, available_quantity, sale_start, sale_end
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      eventId,
      name,
      description,
      pricePaise,
      totalQuantity,
      availableQuantity ?? totalQuantity,
      saleStart,
      saleEnd,
    ],
  )
  return result.rows[0]
}

export async function updateTicketTypeById(
  ticketTypeId,
  { name, description, pricePaise, totalQuantity, availableQuantity, saleStart, saleEnd },
  client = pool,
) {
  await client.query(
    `UPDATE ticket_types
     SET name = $1,
         description = $2,
         price_paise = $3,
         total_quantity = $4,
         available_quantity = $5,
         sale_start = $6,
         sale_end = $7
     WHERE id = $8`,
    [name, description, pricePaise, totalQuantity, availableQuantity, saleStart, saleEnd, ticketTypeId],
  )
}

export async function deleteTicketTypeById(ticketTypeId, client = pool) {
  await client.query(`DELETE FROM ticket_types WHERE id = $1`, [ticketTypeId])
}

export async function replaceEventSpeakers(eventId, speakers = [], client = pool) {
  await client.query(`DELETE FROM event_speakers WHERE event_id = $1`, [eventId])
  for (let i = 0; i < speakers.length; i += 1) {
    const speaker = speakers[i]
    await client.query(
      `INSERT INTO event_speakers (
         event_id, name, title, company, bio, avatar_url, sort_order
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        eventId,
        speaker.name,
        speaker.title || null,
        speaker.company || null,
        speaker.bio || null,
        speaker.avatarUrl || null,
        i,
      ],
    )
  }
}

export async function replaceEventSchedule(eventId, schedule = [], client = pool) {
  await client.query(`DELETE FROM event_schedule_items WHERE event_id = $1`, [eventId])
  for (let i = 0; i < schedule.length; i += 1) {
    const item = schedule[i]
    await client.query(
      `INSERT INTO event_schedule_items (
         event_id, start_time, end_time, title, description, sort_order
       )
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [eventId, item.startTime, item.endTime, item.title, item.description || null, i],
    )
  }
}
