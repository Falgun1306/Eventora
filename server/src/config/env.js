export const nodeEnv = process.env.NODE_ENV?.trim() || 'development'
export const isProduction = nodeEnv === 'production'

export const dbUri = process.env.DB_URI?.trim() || ''

if (!dbUri) {
  for (const key of ['PGHOST', 'PGPORT', 'PGDATABASE', 'PGUSER', 'PGPASSWORD']) {
    if (!process.env[key]) throw new Error('Missing environment variable ' + key)
  }
}

export const port = Number(process.env.PORT || 5000)
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Invalid PORT')
}

export const jwtSecret = process.env.JWT_SECRET?.trim() || ''
if (!jwtSecret) {
  throw new Error('Missing environment variable JWT_SECRET')
}
if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long')
}

export const jwtExpiresIn = process.env.JWT_EXPIRES_IN?.trim() || '7d'
export const authCookieName = process.env.AUTH_COOKIE_NAME?.trim() || 'access_token'
export const clientUrl = (process.env.CLIENT_URL?.trim() || 'http://localhost:5173').replace(/\/+$/, '')
export const allowedOrigins = clientUrl
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean)

export const emailVerificationTtlHours = Number(process.env.EMAIL_VERIFICATION_TTL_HOURS || 24)
if (!Number.isFinite(emailVerificationTtlHours) || emailVerificationTtlHours <= 0) {
  throw new Error('Invalid EMAIL_VERIFICATION_TTL_HOURS')
}

export const passwordResetTtlMinutes = Number(process.env.PASSWORD_RESET_TTL_MINUTES || 30)
if (!Number.isFinite(passwordResetTtlMinutes) || passwordResetTtlMinutes <= 0) {
  throw new Error('Invalid PASSWORD_RESET_TTL_MINUTES')
}

export const sessionTtlDays = Number(process.env.SESSION_TTL_DAYS || 7)
if (!Number.isFinite(sessionTtlDays) || sessionTtlDays <= 0) {
  throw new Error('Invalid SESSION_TTL_DAYS')
}
