import { pool } from '../config/db.js'

const VENUE_COLUMNS = `
  id, name, address_line, city, state, country, postal_code, capacity, created_at, updated_at
`

export function formatVenue(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    addressLine: row.address_line,
    city: row.city,
    state: row.state,
    country: row.country,
    postalCode: row.postal_code,
    capacity: row.capacity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function listVenues(client = pool) {
  const result = await client.query(
    `SELECT ${VENUE_COLUMNS}
     FROM venues
     ORDER BY city ASC, name ASC`,
  )
  return result.rows.map(formatVenue)
}

export async function findVenueById(id, client = pool) {
  const result = await client.query(
    `SELECT ${VENUE_COLUMNS}
     FROM venues
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return formatVenue(result.rows[0])
}

export async function createVenue(
  {
    name,
    addressLine = null,
    city,
    state = null,
    country = 'India',
    postalCode = null,
    capacity = null,
  },
  client = pool,
) {
  const result = await client.query(
    `INSERT INTO venues (name, address_line, city, state, country, postal_code, capacity)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${VENUE_COLUMNS}`,
    [name, addressLine, city, state, country, postalCode, capacity],
  )
  return formatVenue(result.rows[0])
}
