import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { jwtExpiresIn, jwtSecret } from '../config/env.js'

export function generateAccessToken({ userId, sessionId, role }) {
  return jwt.sign(
    { sid: sessionId, role },
    jwtSecret,
    {
      subject: userId,
      expiresIn: jwtExpiresIn,
    },
  )
}

export function verifyAccessToken(token) {
  return jwt.verify(token, jwtSecret)
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

export function generateOpaqueToken() {
  const token = crypto.randomBytes(32).toString('hex')
  return { token, tokenHash: hashToken(token) }
}
