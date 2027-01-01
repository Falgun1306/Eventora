import { port } from './config/env.js'
import { app } from './app.js'
import { pool } from './config/db.js'

const host = process.env.HOST?.trim() || '0.0.0.0'

async function onListen() {
  console.log(`API listening on http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`)
  if (host === '0.0.0.0') {
    console.log(`Also reachable on your Wi-Fi network via http://<your-ipv4>:${port}`)
  }
  try {
    await pool.query('SELECT 1')
    console.log('PostgreSQL connected')
  } catch (error) {
    console.error('PostgreSQL connection failed:', error.message)
  }
}

const server = app.listen(port, host, onListen)

function shutdown() {
  server.close(() => pool.end())
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
