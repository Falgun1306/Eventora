import { pool } from '../config/db.js'

const PUBLIC_USER_COLUMNS = `
  id, name, username, email, role, phone, avatar_url, email_verified_at, status, created_at, updated_at
`

export function formatUser(row) {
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
  }
}

export async function findUserByEmailWithPassword(email, client = pool) {
  const result = await client.query(
    `SELECT ${PUBLIC_USER_COLUMNS}, password_hash FROM users WHERE email = $1`,
    [email],
  )
  return result.rows[0] || null
}

export async function findUserByUsername(username, client = pool) {
  const result = await client.query(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE username = $1`,
    [username],
  )
  return formatUser(result.rows[0])
}

export async function findUserByIdentifierWithPassword(identifier, client = pool) {
  const result = await client.query(
    `SELECT ${PUBLIC_USER_COLUMNS}, password_hash
     FROM users
     WHERE email = $1 OR username = $1`,
    [identifier],
  )
  return result.rows[0] || null
}

export async function findUserByIdWithPassword(id, client = pool) {
  const result = await client.query(
    `SELECT ${PUBLIC_USER_COLUMNS}, password_hash FROM users WHERE id = $1`,
    [id],
  )
  return result.rows[0] || null
}

export async function findUserById(id, client = pool) {
  const result = await client.query(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = $1`,
    [id],
  )
  return formatUser(result.rows[0])
}

export async function createUser(
  { name, username, email, passwordHash, role = 'ATTENDEE', phone = null, avatarUrl = null, emailVerifiedAt = null, status = 'ACTIVE',
  },
  client = pool,
) {
  const result = await client.query(
    `INSERT INTO users (
       name, username, email, password_hash, role, phone, avatar_url, email_verified_at, status
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [name, username, email, passwordHash, role, phone, avatarUrl, emailVerifiedAt, status],
  )
  return formatUser(result.rows[0])
}

export async function updateUserProfile(id, { name, username, phone, avatarUrl }, client = pool) {
  const setClauses = ['updated_at = NOW()']
  const values = []

  if (name !== undefined) {
    values.push(name)
    setClauses.push(`name = $${values.length}`)
  }
  if (username !== undefined) {
    values.push(username)
    setClauses.push(`username = $${values.length}`)
  }
  if (phone !== undefined) {
    values.push(phone)
    setClauses.push(`phone = $${values.length}`)
  }
  if (avatarUrl !== undefined) {
    values.push(avatarUrl)
    setClauses.push(`avatar_url = $${values.length}`)
  }

  values.push(id)
  const result = await client.query(
    `UPDATE users
     SET ${setClauses.join(', ')}
     WHERE id = $${values.length}
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    values,
  )
  return formatUser(result.rows[0])
}

export async function updateUserPassword(id, passwordHash, client = pool) {
  const result = await client.query(
    `UPDATE users
     SET password_hash = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [passwordHash, id],
  )
  return formatUser(result.rows[0])
}

export async function markEmailVerified(id, client = pool) {
  const result = await client.query(
    `UPDATE users
     SET email_verified_at = COALESCE(email_verified_at, NOW()), updated_at = NOW()
     WHERE id = $1
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [id],
  )
  return formatUser(result.rows[0])
}

export async function updateUserRole(id, role, client = pool) {
  const result = await client.query(
    `UPDATE users
     SET role = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [role, id],
  )
  return formatUser(result.rows[0])
}

export async function findUserByEmail(email, client = pool) {
  const result = await client.query(
    `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE email = $1`,
    [email],
  )
  return formatUser(result.rows[0])
}

export async function listUsers(
  { role, status, search, limit = 10, offset = 0 } = {},
  client = pool,
) {
  const conditions = []
  const values = []

  if (role) {
    values.push(role)
    conditions.push(`role = $${values.length}`)
  }

  if (status) {
    values.push(status)
    conditions.push(`status = $${values.length}`)
  }

  if (search) {
    values.push(`%${search}%`)
    const idx = values.length
    conditions.push(`(name ILIKE $${idx} OR email ILIKE $${idx} OR username ILIKE $${idx})`)
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const countResult = await client.query(
    `SELECT COUNT(*)::int AS total FROM users ${whereClause}`,
    values,
  )

  const dataValues = [...values, limit, offset]
  const dataResult = await client.query(
    `SELECT ${PUBLIC_USER_COLUMNS}
     FROM users
     ${whereClause}
     ORDER BY created_at DESC, id DESC
     LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}`,
    dataValues,
  )

  return {
    items: dataResult.rows.map(formatUser),
    total: countResult.rows[0]?.total ?? 0,
  }
}

export async function countActiveAdmins(client = pool) {
  const result = await client.query(
    `SELECT COUNT(*)::int AS total
     FROM users
     WHERE role = 'ADMIN' AND status = 'ACTIVE'`,
  )
  return result.rows[0]?.total ?? 0
}

export async function updateUserByAdmin(
  id,
  { name, username, email, phone, avatarUrl, role, status, emailVerifiedAt },
  client = pool,
) {
  const setClauses = ['updated_at = NOW()']
  const values = []

  const fields = [
    ['name', name],
    ['username', username],
    ['email', email],
    ['phone', phone],
    ['avatar_url', avatarUrl],
    ['role', role],
    ['status', status],
    ['email_verified_at', emailVerifiedAt],
  ]

  for (const [column, value] of fields) {
    if (value !== undefined) {
      values.push(value)
      setClauses.push(`${column} = $${values.length}`)
    }
  }

  values.push(id)
  const result = await client.query(
    `UPDATE users
     SET ${setClauses.join(', ')}
     WHERE id = $${values.length}
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    values,
  )
  return formatUser(result.rows[0])
}

export async function updateUserStatus(id, status, client = pool) {
  const result = await client.query(
    `UPDATE users
     SET status = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [status, id],
  )
  return formatUser(result.rows[0])
}

export async function deleteUserById(id, client = pool) {
  const result = await client.query(
    `DELETE FROM users
     WHERE id = $1
     RETURNING ${PUBLIC_USER_COLUMNS}`,
    [id],
  )
  return formatUser(result.rows[0])
}