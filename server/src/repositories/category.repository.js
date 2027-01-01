import { pool } from '../config/db.js'

function formatCategory(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    eventCount: row.event_count,
  }
}

export async function findAllCategories(client = pool) {
  const result = await client.query(
    `SELECT
       c.id,
       c.name,
       c.slug,
       c.description,
       COUNT(e.id)::int AS event_count
     FROM categories c
     LEFT JOIN events e
       ON e.category_id = c.id
      AND e.status = 'PUBLISHED'
      AND e.start_time > NOW()
     GROUP BY c.id
     ORDER BY c.name ASC`,
  )
  return result.rows.map(formatCategory)
}

export async function findCategoryById(id, client = pool) {
  const result = await client.query(
    `SELECT id, name, slug, description, 0::int AS event_count
     FROM categories
     WHERE id = $1
     LIMIT 1`,
    [id],
  )
  return formatCategory(result.rows[0])
}