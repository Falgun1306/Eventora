import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'
import {
  emailVerificationTtlHours,
  isProduction,
  passwordResetTtlMinutes,
  sessionTtlDays,
} from '../config/env.js'
import {
  createAuthToken,
  findValidTokenForUpdate,
  invalidateActiveTokensForUser,
  markTokenUsed,
} from '../repositories/authToken.repository.js'
import {
  createSession,
  revokeAllUserSessions,
  revokeSession,
} from '../repositories/session.repository.js'
import {
  createUser,
  findUserByEmailWithPassword,
  findUserByIdentifierWithPassword,
  findUserByIdWithPassword,
  findUserByUsername,
  formatUser,
  markEmailVerified,
  updateUserPassword,
} from '../repositories/user.repository.js'
import { ApiError } from '../utility/apiError.js'
import {
  generateAccessToken,
  generateOpaqueToken,
  hashToken,
} from '../utility/generateToken.js'
import { sendPasswordResetEmail, sendVerificationEmail } from '../utility/mailer.js'

const BCRYPT_ROUNDS = 10
const MS_PER_MINUTE = 60 * 1000
const MS_PER_HOUR = 60 * MS_PER_MINUTE
const MS_PER_DAY = 24 * MS_PER_HOUR

function getSessionExpiry() {
  return new Date(Date.now() + sessionTtlDays * MS_PER_DAY)
}

export async function registerUser({ name, username, email, password, phone, avatarUrl }) {
  const existingEmail = await findUserByEmailWithPassword(email)
  if (existingEmail) {
    throw new ApiError(409, 'An account with this email already exists', 'EMAIL_ALREADY_EXISTS')
  }

  const existingUsername = await findUserByUsername(username)
  if (existingUsername) {
    throw new ApiError(409, 'This username is already taken', 'USERNAME_ALREADY_EXISTS')
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  const { token: verificationToken, tokenHash: verificationTokenHash } = generateOpaqueToken()
  const verificationExpiresAt = new Date(Date.now() + emailVerificationTtlHours * MS_PER_HOUR)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const user = await createUser(
      {
        name,
        username,
        email,
        passwordHash,
        role: 'ATTENDEE',
        phone: phone ?? null,
        avatarUrl: avatarUrl ?? null,
      },
      client,
    )

    await createAuthToken(
      {
        userId: user.id,
        type: 'EMAIL_VERIFICATION',
        tokenHash: verificationTokenHash,
        expiresAt: verificationExpiresAt,
      },
      client,
    )

    const session = await createSession(
      { userId: user.id, expiresAt: getSessionExpiry() },
      client,
    )

    await client.query('COMMIT')

    const accessToken = generateAccessToken({
      userId: user.id,
      sessionId: session.id,
      role: user.role,
    })

    sendVerificationEmail({ email: user.email, token: verificationToken })

    return {
      user,
      accessToken,
      ...(isProduction ? {} : { emailVerificationToken: verificationToken }),
    }
  } catch (error) {
    await client.query('ROLLBACK')
    if (error?.code === '23505') {
      if (error.constraint === 'users_username_key') {
        throw new ApiError(409, 'This username is already taken', 'USERNAME_ALREADY_EXISTS')
      }
      throw new ApiError(409, 'An account with this email already exists', 'EMAIL_ALREADY_EXISTS')
    }
    throw error
  } finally {
    client.release()
  }
}

export async function loginUser({ identifier, email, username, password }) {
  const loginKey = identifier || email || username
  const userRow = await findUserByIdentifierWithPassword(loginKey)
  if (!userRow) {
    throw new ApiError(401, 'Invalid credentials', 'INVALID_CREDENTIALS')
  }

  const passwordMatches = await bcrypt.compare(password, userRow.password_hash)
  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid credentials', 'INVALID_CREDENTIALS')
  }

  if (userRow.status !== 'ACTIVE') {
    throw new ApiError(403, 'Account is blocked', 'ACCOUNT_BLOCKED')
  }

  const session = await createSession({
    userId: userRow.id,
    expiresAt: getSessionExpiry(),
  })

  const accessToken = generateAccessToken({
    userId: userRow.id,
    sessionId: session.id,
    role: userRow.role,
  })

  return {
    user: formatUser(userRow),
    accessToken,
  }
}

export async function logoutUser({ sessionId, userId }) {
  await revokeSession(sessionId, userId)
}

export async function verifyUserEmail({ token }) {
  const tokenHash = hashToken(token)
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const tokenRecord = await findValidTokenForUpdate(tokenHash, 'EMAIL_VERIFICATION', client)
    if (!tokenRecord || tokenRecord.used_at || new Date(tokenRecord.expires_at) <= new Date()) {
      throw new ApiError(400, 'Invalid or expired verification token', 'INVALID_VERIFICATION_TOKEN')
    }

    await markTokenUsed(tokenRecord.id, client)
    const user = await markEmailVerified(tokenRecord.user_id, client)

    await client.query('COMMIT')
    return { user }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function requestPasswordReset({ email }) {
  const userRow = await findUserByEmailWithPassword(email)
  if (!userRow || userRow.status !== 'ACTIVE') {
    return {}
  }

  const { token: resetToken, tokenHash } = generateOpaqueToken()
  const expiresAt = new Date(Date.now() + passwordResetTtlMinutes * MS_PER_MINUTE)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await invalidateActiveTokensForUser(userRow.id, 'PASSWORD_RESET', client)
    await createAuthToken(
      {
        userId: userRow.id,
        type: 'PASSWORD_RESET',
        tokenHash,
        expiresAt,
      },
      client,
    )
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }

  sendPasswordResetEmail({ email: userRow.email, token: resetToken })

  return isProduction ? {} : { resetToken }
}

export async function resetUserPassword({ token, newPassword }) {
  const tokenHash = hashToken(token)
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const tokenRecord = await findValidTokenForUpdate(tokenHash, 'PASSWORD_RESET', client)
    if (!tokenRecord || tokenRecord.used_at || new Date(tokenRecord.expires_at) <= new Date()) {
      throw new ApiError(400, 'Invalid or expired password reset token', 'INVALID_RESET_TOKEN')
    }

    await markTokenUsed(tokenRecord.id, client)
    await updateUserPassword(tokenRecord.user_id, passwordHash, client)
    await revokeAllUserSessions(tokenRecord.user_id, client)

    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function changeUserPassword({ userId, currentPassword, newPassword }) {
  const userRow = await findUserByIdWithPassword(userId)
  if (!userRow) {
    throw new ApiError(404, 'User not found', 'USER_NOT_FOUND')
  }

  const passwordMatches = await bcrypt.compare(currentPassword, userRow.password_hash)
  if (!passwordMatches) {
    throw new ApiError(400, 'Current password is incorrect', 'INVALID_CURRENT_PASSWORD')
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const updatedUser = await updateUserPassword(userId, passwordHash, client)
    await revokeAllUserSessions(userId, client)
    const session = await createSession(
      { userId, expiresAt: getSessionExpiry() },
      client,
    )
    await client.query('COMMIT')

    const accessToken = generateAccessToken({
      userId: updatedUser.id,
      sessionId: session.id,
      role: updatedUser.role,
    })

    return { user: updatedUser, accessToken }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
