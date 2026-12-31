import pg from 'pg'
import { dbUri } from './env.js'

export const pool = new pg.Pool({
  ...(dbUri ? { connectionString: dbUri } : {}),
  connectionTimeoutMillis: 5000,
})

pool.on('error', (error) => {
  console.error('Idle database connection failed', error.message)
})