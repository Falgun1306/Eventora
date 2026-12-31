import { authCookieName } from '../config/env.js'
import { findActiveSessionWithUser } from '../repositories/session.repository.js'
import { ApiError } from '../utility/apiError.js'
import { verifyAccessToken } from '../utility/generateToken.js'
import { asyncHandler } from './asyncHandler.js'

function extractToken(req) {
  const cookieToken = req.cookies?.[authCookieName]
  if (cookieToken) return cookieToken

  const authHeader = req.get('authorization')
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim()
    if (bearer) return bearer
  }
  return null
}

export const auth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req)
  if (!token) {
    throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED')
  }

  const payload = verifyAccessToken(token)
  if (!payload?.sub || !payload?.sid) {
    throw new ApiError(401, 'Invalid authentication token', 'INVALID_TOKEN')
  }

  const session = await findActiveSessionWithUser(payload.sid, payload.sub)
  if (!session) {
    throw new ApiError(401, 'Session expired or revoked', 'SESSION_INVALID')
  }

  if (session.status !== 'ACTIVE') {
    throw new ApiError(403, 'Account is blocked', 'ACCOUNT_BLOCKED')
  }

  req.sessionId = session.session_id
  req.user = {
    id: session.user_id,
    name: session.name,
    username: session.username,
    email: session.email,
    role: session.role,
    phone: session.phone,
    avatarUrl: session.avatar_url,
    emailVerifiedAt: session.email_verified_at,
    status: session.status,
    createdAt: session.created_at,
    updatedAt: session.updated_at,
  }
  next()
})
