import { pool } from '../config/db.js'

export async function createSession({ userId, expiresAt }, client = pool) {
  const result = await client.query(
    `INSERT INTO sessions (user_id, expires_at)
     VALUES ($1, $2)
     RETURNING id, user_id, expires_at, revoked_at, created_at`,
    [userId, expiresAt],
  )
  return result.rows[0]
}

export async function findActiveSessionWithUser(sessionId, userId, client = pool) {
  const result = await client.query(
    `SELECT
       s.id AS session_id,
       u.id AS user_id,
       u.name,
       u.username,
       u.email,
       u.role,
       u.phone,
       u.avatar_url,
       u.email_verified_at,
       u.status,
       u.created_at,
       u.updated_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.id = $1
       AND s.user_id = $2
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()`,
    [sessionId, userId],
  )
  return result.rows[0] || null
}

export async function revokeSession(sessionId, userId, client = pool) {
  const result = await client.query(
    `UPDATE sessions
     SET revoked_at = NOW()
     WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL
     RETURNING id`,
    [sessionId, userId],
  )
  return result.rowCount > 0
}

export async function revokeAllUserSessions(userId, client = pool) {
  await client.query(
    `UPDATE sessions
     SET revoked_at = NOW()
     WHERE user_id = $1 AND revoked_at IS NULL`,
    [userId],
  )
}
