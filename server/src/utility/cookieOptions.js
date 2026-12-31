import { isProduction, sessionTtlDays } from '../config/env.js'

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: sessionTtlDays * MS_PER_DAY,
  }
}

export function getClearAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  }
}
