import bcrypt from 'bcryptjs'
import { pool } from '../src/config/db.js'

const name = process.env.ADMIN_NAME?.trim() || 'System Admin'
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD
const defaultUsername = email
  ? email.split('@')[0].replace(/[^a-z0-9._-]/g, '_').slice(0, 50).padEnd(3, '0')
  : 'admin'
const username = (process.env.ADMIN_USERNAME?.trim().toLowerCase() || defaultUsername)

if (!email || !password) {
  console.error(
    'Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env (or the environment) before running npm run seed:admin.',
  )
  await pool.end()
  process.exit(1)
}

if (password.length < 8) {
  console.error('ADMIN_PASSWORD must be at least 8 characters long.')
  await pool.end()
  process.exit(1)
}

try {
  const passwordHash = await bcrypt.hash(password, 10)
  const result = await pool.query(
    `INSERT INTO users (name, username, email, password_hash, role, email_verified_at, status)
     VALUES ($1, $2, $3, $4, 'ADMIN', NOW(), 'ACTIVE')
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           username = EXCLUDED.username,
           password_hash = EXCLUDED.password_hash,
           role = 'ADMIN',
           email_verified_at = COALESCE(users.email_verified_at, NOW()),
           status = 'ACTIVE',
           updated_at = NOW()
     RETURNING id, name, username, email, role, status`,
    [name, username, email, passwordHash],
  )
  console.log('Admin account ready:', result.rows[0])
} catch (error) {
  console.error('Failed to seed admin:', error.message)
  process.exitCode = 1
} finally {
  await pool.end()
}
