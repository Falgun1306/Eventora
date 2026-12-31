import { pool } from '../config/db.js'

const ORGANIZER_PROFILE_COLUMNS = `
  id,
  user_id,
  organizer_name,
  organization_name,
  slug,
  bio,
  website_url,
  support_email,
  support_phone,
  logo_url,
  is_verified,
  created_at,
  updated_at
`

const ORGANIZER_JOIN_COLUMNS = `
  u.id,
  u.name,
  u.username,
  u.email,
  u.role,
  u.phone,
  u.avatar_url,
  u.email_verified_at,
  u.status,
  u.created_at,
  u.updated_at,
  op.id AS profile_id,
  op.organizer_name,
  op.organization_name,
  op.slug AS organization_slug,
  op.bio,
  op.website_url,
  op.support_email,
  op.support_phone,
  op.logo_url,
  op.is_verified,
  op.created_at AS profile_created_at,
  op.updated_at AS profile_updated_at
`

export function formatOrganizerProfile(row) {
  if (!row) return null
  return {
    id: row.id,
    userId: row.user_id,
    organizerName: row.organizer_name,
    organizationName: row.organization_name,
    slug: row.slug,
    bio: row.bio,
    websiteUrl: row.website_url,
    supportEmail: row.support_email,
    supportPhone: row.support_phone,
    logoUrl: row.logo_url,
    isVerified: row.is_verified,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function formatOrganizer(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    role: row.role,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    emailVerifiedAt: row.email_verified_at,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    profile: row.profile_id
      ? {
          id: row.profile_id,
          organizerName: row.organizer_name,
          organizationName: row.organization_name,
          slug: row.organization_slug,
          bio: row.bio,
          websiteUrl: row.website_url,
          supportEmail: row.support_email,
          supportPhone: row.support_phone,
          logoUrl: row.logo_url,
          isVerified: row.is_verified,
          createdAt: row.profile_created_at,
          updatedAt: row.profile_updated_at,
        }
      : null,
  }
}

export async function listOrganizers(
  { status, isVerified, search, limit = 10, offset = 0 } = {},
  client = pool,
) {
  const conditions = [`u.role = 'ORGANIZER'`]
  const values = []

  if (status) {
    values.push(status)
    conditions.push(`u.status = $${values.length}`)
  }

  if (isVerified !== undefined) {
    values.push(isVerified)
    conditions.push(`COALESCE(op.is_verified, FALSE) = $${values.length}`)
  }

  if (search) {
    values.push(`%${search}%`)
    const idx = values.length
    conditions.push(`(
      u.name ILIKE $${idx}
      OR u.email ILIKE $${idx}
      OR u.username ILIKE $${idx}
      OR op.organization_name ILIKE $${idx}
      OR op.organizer_name ILIKE $${idx}
      OR op.slug ILIKE $${idx}
    )`)
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`

  const countResult = await client.query(
    `SELECT COUNT(*)::int AS total
     FROM users u
     LEFT JOIN organizer_profiles op ON op.user_id = u.id
     ${whereClause}`,
    values,
  )

  const dataValues = [...values, limit, offset]
  const dataResult = await client.query(
    `SELECT ${ORGANIZER_JOIN_COLUMNS}
     FROM users u
     LEFT JOIN organizer_profiles op ON op.user_id = u.id
     ${whereClause}
     ORDER BY u.created_at DESC, u.id DESC
     LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}`,
    dataValues,
  )

  return {
    items: dataResult.rows.map(formatOrganizer),
    total: countResult.rows[0]?.total ?? 0,
  }
}

export async function findOrganizerById(userId, client = pool) {
  const result = await client.query(
    `SELECT ${ORGANIZER_JOIN_COLUMNS}
     FROM users u
     LEFT JOIN organizer_profiles op ON op.user_id = u.id
     WHERE u.id = $1 AND u.role = 'ORGANIZER'`,
    [userId],
  )
  return formatOrganizer(result.rows[0])
}

export async function findOrganizerProfileBySlug(slug, client = pool) {
  const result = await client.query(
    `SELECT ${ORGANIZER_PROFILE_COLUMNS}
     FROM organizer_profiles
     WHERE slug = $1`,
    [slug],
  )
  return formatOrganizerProfile(result.rows[0])
}

export async function createOrganizerProfile(
  {
    userId,
    organizerName = null,
    organizationName,
    slug,
    bio = null,
    websiteUrl = null,
    supportEmail = null,
    supportPhone = null,
    logoUrl = null,
    isVerified = false,
  },
  client = pool,
) {
  const result = await client.query(
    `INSERT INTO organizer_profiles (
       user_id,
       organizer_name,
       organization_name,
       slug,
       bio,
       website_url,
       support_email,
       support_phone,
       logo_url,
       is_verified
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING ${ORGANIZER_PROFILE_COLUMNS}`,
    [
      userId,
      organizerName,
      organizationName,
      slug,
      bio,
      websiteUrl,
      supportEmail,
      supportPhone,
      logoUrl,
      isVerified,
    ],
  )
  return formatOrganizerProfile(result.rows[0])
}

export async function updateOrganizerProfile(
  userId,
  {
    organizerName,
    organizationName,
    slug,
    bio,
    websiteUrl,
    supportEmail,
    supportPhone,
    logoUrl,
    isVerified,
  },
  client = pool,
) {
  const setClauses = ['updated_at = NOW()']
  const values = []

  const fields = [
    ['organizer_name', organizerName],
    ['organization_name', organizationName],
    ['slug', slug],
    ['bio', bio],
    ['website_url', websiteUrl],
    ['support_email', supportEmail],
    ['support_phone', supportPhone],
    ['logo_url', logoUrl],
    ['is_verified', isVerified],
  ]

  for (const [column, value] of fields) {
    if (value !== undefined) {
      values.push(value)
      setClauses.push(`${column} = $${values.length}`)
    }
  }

  values.push(userId)
  const result = await client.query(
    `UPDATE organizer_profiles
     SET ${setClauses.join(', ')}
     WHERE user_id = $${values.length}
     RETURNING ${ORGANIZER_PROFILE_COLUMNS}`,
    values,
  )
  return formatOrganizerProfile(result.rows[0])
}

export async function updateOrganizerVerification(userId, isVerified, client = pool) {
  const result = await client.query(
    `UPDATE organizer_profiles
     SET is_verified = $1, updated_at = NOW()
     WHERE user_id = $2
     RETURNING ${ORGANIZER_PROFILE_COLUMNS}`,
    [isVerified, userId],
  )
  return formatOrganizerProfile(result.rows[0])
}

export async function deleteOrganizerProfile(userId, client = pool) {
  const result = await client.query(
    `DELETE FROM organizer_profiles
     WHERE user_id = $1
     RETURNING ${ORGANIZER_PROFILE_COLUMNS}`,
    [userId],
  )
  return formatOrganizerProfile(result.rows[0])
}