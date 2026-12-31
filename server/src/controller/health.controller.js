import { pool } from '../config/db.js'
import { sendError, sendSuccess } from '../utility/apiResponse.js'

export async function checkHealth(_req, res) {
  try {
    await pool.query('SELECT 1')
    return sendSuccess(res, {
      message: 'Service is healthy',
      data: { database: 'connected' },
    })
  } catch (error) {
    console.error('Database check failed', error.message)
    return sendError(res, {
      statusCode: 503,
      message: 'Database is unavailable',
      code: 'DATABASE_UNAVAILABLE',
    })
  }
}
