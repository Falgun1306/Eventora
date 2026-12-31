import { pool } from '../config/db.js'

const BASE_EVENT_SELECT = `
  SELECT
    e.id,
    e.title,
    e.slug,
    e.description,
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
    COALESCE(ts.min_price_paise, 0)::bigint AS min_price_paise,
    COALESCE(ts.max_price_paise, 0)::bigint AS max_price_paise,
    COALESCE(ts.total_tickets, 0)::int AS total_tickets,
    COALESCE(ts.available_tickets, 0)::int AS available_tickets,
    COALESCE(ts.sold_tickets, 0)::int AS sold_tickets,
    COALESCE(bs.recent_bookings, 0)::int AS recent_bookings
  FROM events e
  INNER JOIN categories c ON c.id = e.category_id
  LEFT JOIN venues v ON v.id = e.venue_id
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

function formatEvent(row) {
  if (!row) return null
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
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
    recentBookings: row.recent_bookings,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function findFeaturedEvents({ city, limit = 4 } = {}, client = pool) {
  const conditions = [`e.status = 'PUBLISHED'`, `e.is_featured = TRUE`, `e.start_time > NOW()`]
  const values = []

  if (city) {
    values.push(city)
    conditions.push(`LOWER(v.city) = LOWER($${values.length})`)
  }

  values.push(limit)
  const result = await client.query(
    `${BASE_EVENT_SELECT}
     WHERE ${conditions.join(' AND ')}
     ORDER BY e.start_time ASC
     LIMIT $${values.length}`,
    values,
  )
  return result.rows.map(formatEvent)
}

export async function findTrendingEvents({ city, limit = 4 } = {}, client = pool) {
  const conditions = [`e.status = 'PUBLISHED'`, `e.start_time > NOW()`]
  const values = []

  if (city) {
    values.push(city)
    conditions.push(`LOWER(v.city) = LOWER($${values.length})`)
  }

  values.push(limit)
  const result = await client.query(
    `${BASE_EVENT_SELECT}
     WHERE ${conditions.join(' AND ')}
     ORDER BY COALESCE(bs.recent_bookings, 0) DESC,
              COALESCE(ts.sold_tickets, 0) DESC,
              e.start_time ASC
     LIMIT $${values.length}`,
    values,
  )
  return result.rows.map(formatEvent)
}

export async function findUpcomingEvents({ city, limit = 4 } = {}, client = pool) {
  const conditions = [`e.status = 'PUBLISHED'`, `e.start_time > NOW()`]
  const values = []

  if (city) {
    values.push(city)
    conditions.push(`LOWER(v.city) = LOWER($${values.length})`)
  }

  values.push(limit)
  const result = await client.query(
    `${BASE_EVENT_SELECT}
     WHERE ${conditions.join(' AND ')}
     ORDER BY e.start_time ASC
     LIMIT $${values.length}`,
    values,
  )
  return result.rows.map(formatEvent)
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

const SORT_CLAUSE_MAP = {
  soonest: 'e.start_time ASC',
  trending: 'COALESCE(bs.recent_bookings, 0) DESC, COALESCE(ts.sold_tickets, 0) DESC, e.start_time ASC',
  price_asc: 'ts.min_price_paise ASC NULLS LAST, e.start_time ASC',
  price_desc: 'ts.min_price_paise DESC NULLS LAST, e.start_time ASC',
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

function formatTicketType(row) {
  if (!row) return null
  const pricePaise = Number(row.price_paise)
  return {
    id: row.id,
    name: row.name,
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

export async function findPublishedEventBySlug(slug, client = pool) {
  const eventResult = await client.query(
    `${BASE_EVENT_SELECT}
     WHERE e.slug = $1 AND e.status = 'PUBLISHED'
     LIMIT 1`,
    [slug],
  )

  const row = eventResult.rows[0]
  if (!row) return null

  const [organizerResult, ticketTypesResult, speakersResult] = await Promise.all([
    client.query(
      `SELECT
         u.id,
         u.name,
         u.username,
         u.avatar_url
       FROM events e
       INNER JOIN users u ON u.id = e.organizer_id
       WHERE e.id = $1`,
      [row.id],
    ),
    client.query(
      `SELECT
         id,
         name,
         price_paise,
         total_quantity,
         available_quantity,
         sale_start,
         sale_end
       FROM ticket_types
       WHERE event_id = $1
       ORDER BY price_paise ASC, sale_start ASC`,
      [row.id],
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
      [row.id],
    ),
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
        }
      : null,
    ticketTypes: ticketTypesResult.rows.map(formatTicketType),
    speakers: speakersResult.rows.map(formatSpeaker),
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