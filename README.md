# Event Management • Local setup

The first milestone is a React page that displays **PostgreSQL connected** after Express successfully runs `SELECT 1`. No event tables or user accounts are needed yet.

This guide uses JavaScript, Vite, Express and the `pg` PostgreSQL driver. Commands are for Windows PowerShell. Run them in order.

## Project structure

Keep the React client and Express API in one repository. Each app owns its dependencies and lockfile. This tree shows the files used in the first milestone. Vite also generates starter assets and lint settings.

```text
event-management/
├── README.md
├── .gitignore
├── client/
│   ├── package.json
│   ├── package-lock.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       └── features/
│           └── health/
│               ├── api/
│               │   └── getHealth.js
│               └── components/
│                   └── ConnectionStatus.jsx
└── server/
    ├── package.json
    ├── package-lock.json
    ├── .env.example
    ├── .env                   # local only
    └── src/
        ├── server.js          # start and stop the HTTP server
        ├── app.js             # configure Express and mount routes
        ├── config/
        │   └── env.js
        ├── db/
        │   └── pool.js
        └── modules/
            └── health/
                ├── health.routes.js
                └── health.controller.js
```

### Where future code belongs

Add these folders when you write their first files. The health check is the only feature needed today.

| Responsibility | Location |
| --- | --- |
| Event screens, forms, hooks and API calls | `client/src/features/events/{pages,components,hooks,api}/` |
| UI reused across features | `client/src/components/ui/` |
| Event endpoints, HTTP handlers, business rules, SQL and validation | `server/src/modules/events/` with `events.routes.js`, `events.controller.js`, `events.service.js`, `events.repository.js` and `events.schema.js` |
| Shared authentication and error handling | `server/src/middleware/` |
| Versioned SQL changes and development data | `server/db/migrations/` and `server/db/seeds/` |
| Tests | Unit tests beside the code, API tests in `server/tests/integration/`, browser tests in `tests/e2e/` |

Follow the same feature boundaries for auth and bookings. Keep transaction rules in services and SQL in repositories. A simple connectivity probe only needs a route and a handler.

## 1. Check the prerequisites

Install [Node.js 24 LTS](https://nodejs.org/en/download) with npm and [PostgreSQL](https://www.postgresql.org/download/windows/) with pgAdmin 4. During PostgreSQL setup, remember the password you set for the database administrator and the port (usually 5432).

Open a new PowerShell window and check both commands print versions.

```powershell
node -v
npm -v
```

## 2. Create the project

From your projects folder, run the following commands. If you already have an empty project folder, open it and skip the first two lines.

```powershell
npm create vite@latest client -- --template react
cd client
npm install
cd ..
mkdir server
cd server
npm init -y
npm install express pg
npm pkg set type=module
npm pkg set "scripts.dev=node --watch --env-file=.env src/server.js"
npm pkg set "scripts.start=node src/server.js"
cd ..
```

If npm asks to install create-vite, accept. If Vite offers to install and start immediately, choose **No** so you can finish the setup first.

Open the whole `event-management` folder in VS Code. Save this README at the root. Create a root `.gitignore` with the following contents so Git ignores local passwords and generated files in both apps.

```gitignore
node_modules/
dist/
.env
.env.*
!.env.example
*.log
```

### Create the feature folders

From the project root, run this block for both new and existing setups.

```powershell
$folders = @(
  "client/src/features/health/api",
  "client/src/features/health/components",
  "server/src/config",
  "server/src/db",
  "server/src/modules/health"
)
New-Item -ItemType Directory -Force -Path $folders | Out-Null
```

**Already set up the earlier version?** Keep your database and `server/.env`. Skip the installation and SQL commands. Move `server/src/db.js` to `server/src/db/pool.js` and follow sections 4 and 5, replacing the old file contents where applicable.


## 4. Connect Express to PostgreSQL

Save the template below as **`server/.env.example`** with the placeholder intact. Copy it to **`server/.env`** and edit only the copy. Use the same password you chose for `event_app`. Keep the quotes, especially if the password includes a # character.

```dotenv
PORT=5000
PGHOST=127.0.0.1
PGPORT=5432
PGDATABASE=event_management
PGUSER=event_app
PGPASSWORD="replace_with_your_local_password"
```

Keep these credentials in the server folder only. Node loads this file through the dev script. The [pg driver](https://node-postgres.com/features/connecting) reads the PG variables automatically.

Create **`server/src/config/env.js`**. Fail early if a required setting is missing.

```js
for (const key of ['PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'PGPASSWORD']) {
  if (!process.env[key]) throw new Error('Missing environment variable ' + key)
}

export const port = Number(process.env.PORT || 5000)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Invalid PORT')
}
```

Create **`server/src/db/pool.js`**. The server shares one pool of reusable database connections across requests.

```js
import pg from 'pg'

export const pool = new pg.Pool({
  connectionTimeoutMillis: 5000,
})

pool.on('error', (error) => {
  console.error('Idle database connection failed', error.message)
})
```

Create **`server/src/modules/health/health.controller.js`**.

```js
import { pool } from '../../db/pool.js'

export async function checkHealth(_req, res) {
  try {
    await pool.query('SELECT 1')
    res.json({ database: 'connected' })
  } catch (error) {
    console.error('Database check failed', error.message)
    res.status(503).json({ database: 'unavailable' })
  }
}
```

Create **`server/src/modules/health/health.routes.js`**.

```js
import { Router } from 'express'
import { checkHealth } from './health.controller.js'

export const healthRouter = Router()
healthRouter.get('/', checkHealth)
```

Create **`server/src/app.js`**. Tests can import this app without opening a listening port.

```js
import express from 'express'
import { healthRouter } from './modules/health/health.routes.js'

export const app = express()
app.use(express.json())
app.use('/api/health', healthRouter)
```

Create **`server/src/server.js`**. Local development uses `npm run dev`. The `npm start` script expects the environment variables to be supplied by the host.

```js
import { port } from './config/env.js'
import { app } from './app.js'
import { pool } from './db/pool.js'

const server = app.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log('API listening on port', port)
})

function shutdown() {
  server.close(() => pool.end())
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
```

### Check the server first

In **Terminal 1**, starting at the project root, run these commands and leave the terminal open.

```powershell
cd server
npm run dev
```

Open [the API health endpoint](http://127.0.0.1:5000/api/health). The startup message only confirms Express is listening. This response confirms PostgreSQL answered the query.

```json
{"database":"connected"}
```

If you see `unavailable`, check Terminal 1 before moving on.

## 5. Connect React to Express

Replace **`client/vite.config.js`** with the following configuration. During development, Vite forwards requests starting with `/api` to Express.

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:5000',
    },
  },
})
```

Create **`client/src/features/health/api/getHealth.js`**.

```js
export async function getHealth(signal) {
  const response = await fetch('/api/health', { signal })
  if (response.status === 503) return false
  if (!response.ok) throw new Error('Health request failed')
  const data = await response.json()
  return data.database === 'connected'
}
```

Create **`client/src/features/health/components/ConnectionStatus.jsx`**.

```jsx
import { useEffect, useState } from 'react'
import { getHealth } from '../api/getHealth.js'

export default function ConnectionStatus() {
  const [status, setStatus] = useState('Checking connection…')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    getHealth(signal)
      .then(connected => {
        if (!signal.aborted) {
          setStatus(connected ? 'PostgreSQL connected' : 'PostgreSQL unavailable')
        }
      })
      .catch(() => {
        if (!signal.aborted) setStatus('Cannot reach the API')
      })

    return () => controller.abort()
  }, [])

  return <p role="status">{status}</p>
}
```

Replace **`client/src/App.jsx`**. Leave Vite’s generated `main.jsx` in place.

```jsx
import ConnectionStatus from './features/health/components/ConnectionStatus.jsx'

export default function App() {
  return (
    <main>
      <h1>Event Management</h1>
      <ConnectionStatus />
    </main>
  )
}
```

In **Terminal 2**, starting at the project root, run the client.

```powershell
cd client
npm run dev
```

Open the address Vite prints, usually [http://localhost:5173](http://localhost:5173). When the page shows **PostgreSQL connected**, the full request path works. Stop here for the first milestone.

## Running the project again

Make sure the PostgreSQL service is running. Open two terminals at the project root.

| Terminal | Open folder | Start |
| --- | --- | --- |
| 1 · Express | `cd server` | `npm run dev` |
| 2 · React | `cd client` | `npm run dev` |

Press Ctrl+C in each terminal to stop the dev servers. You only need to create the database once.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| PowerShell blocks npm.ps1 | Use `npm.cmd` in place of `npm` in the commands. |
| ECONNREFUSED on 5432 | Open Windows Services and start PostgreSQL. Check the port in pgAdmin and `server/.env`. |
| Password authentication failed | Check the password for `event_app`. Restart Express after editing `.env`. |
| Database does not exist | Verify the database name and server port in pgAdmin. |
| EADDRINUSE on 5000 | Stop the other process or change both `PORT` and the Vite proxy target. Restart both servers. |
| API works directly but React cannot reach it | Check `client/vite.config.js`, restart Vite and reload the page. |
