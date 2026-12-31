import { port } from './config/env.js'
import { app } from './app.js'
import { pool } from './config/db.js'

async function onListen() {
  console.log('API listening on port', port)
  try {
    await pool.query('SELECT 1')
    console.log('PostgreSQL connected')
  } catch (error) {
    console.error('PostgreSQL connection failed:', error.message)
  }
}

const server = process.env.HOST
  ? app.listen(port, process.env.HOST, onListen)
  : app.listen(port, onListen)

function shutdown() {
  server.close(() => pool.end())
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
