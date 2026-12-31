import { pool } from '../config/db.js'

export async function invalidateActiveTokensForUser(userId, type, client = pool) {
  await client.query(
    `UPDATE auth_tokens
     SET used_at = NOW()
     WHERE user_id = $1 AND type = $2 AND used_at IS NULL`,
    [userId, type],
  )
}

export async function createAuthToken({ userId, type, tokenHash, expiresAt }, client = pool) {
  const result = await client.query(
    `INSERT INTO auth_tokens (user_id, type, token_hash, expires_at)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, type, expires_at, created_at`,
    [userId, type, tokenHash, expiresAt],
  )
  return result.rows[0]
}

export async function findValidTokenForUpdate(tokenHash, type, client) {
  const result = await client.query(
    `SELECT id, user_id, type, expires_at, used_at
     FROM auth_tokens
     WHERE token_hash = $1 AND type = $2
     FOR UPDATE`,
    [tokenHash, type],
  )
  return result.rows[0] || null
}

export async function markTokenUsed(tokenId, client = pool) {
  await client.query(
    `UPDATE auth_tokens
     SET used_at = NOW()
     WHERE id = $1`,
    [tokenId],
  )
}
