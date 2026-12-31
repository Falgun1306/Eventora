import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'
import {
  createOrganizerProfile,
  findOrganizerById,
  findOrganizerProfileBySlug,
  listOrganizers as listOrganizersRepo,
  updateOrganizerProfile,
  updateOrganizerVerification as updateOrganizerVerificationRepo,
} from '../repositories/organizer.repository.js'
import { revokeAllUserSessions } from '../repositories/session.repository.js'
import {
  createUser as createUserRepo,
  deleteUserById,
  findUserByEmail,
  findUserById,
  findUserByUsername,
  listUsers as listUsersRepo,
  updateUserByAdmin,
  updateUserStatus as updateUserStatusRepo,
} from '../repositories/user.repository.js'
import { ApiError } from '../utility/apiError.js'

const BCRYPT_ROUNDS = 10

function buildPaginationMeta({total, page, limit}){
    return{
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total/limit))
    }
}

function generateSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180)
}

function mapDbError(error, contextMessage) {
  if (error?.code === '23505') {
    if (error.constraint === 'users_email_key') {
      return new ApiError(409, 'An account with this email already exists', 'EMAIL_ALREADY_EXISTS')
    }
    if (error.constraint === 'users_username_key') {
      return new ApiError(409, 'This username is already taken', 'USERNAME_ALREADY_EXISTS')
    }
    if (error.constraint === 'organizer_profiles_slug_key') {
      return new ApiError(409, 'This organization slug is already taken', 'SLUG_ALREADY_EXISTS')
    }
    return new ApiError(409, 'A record with the provided value already exists', 'CONFLICT')
  }

  if (error?.code === '23503') {
    return new ApiError(
      409,
      contextMessage || 'Cannot delete record because it is referenced by other records',
      'FOREIGN_KEY_CONFLICT',
    )
  }

  return error
}

async function ensureUsernameAvailable(username, excludeUserId = null, client = pool) {
  if (username === undefined) return
  const existing = await findUserByUsername(username, client)
  if (existing && existing.id !== excludeUserId) {
    throw new ApiError(409, 'This username is already taken', 'USERNAME_ALREADY_EXISTS')
  }
}

async function ensureSlugAvailable(slug, excludeUserId = null, client = pool) {
  if (slug === undefined) return
  const existing = await findOrganizerProfileBySlug(slug, client)
  if (existing && existing.userId !== excludeUserId) {
    throw new ApiError(409, 'This organization slug is already taken', 'SLUG_ALREADY_EXISTS')
  }
}

async function ensureEmailAvailable(email, excludeUserId = null, client = pool) {
  if (email === undefined) return
  const existing = await findUserByEmail(email, client)
  if (existing && existing.id !== excludeUserId) {
    throw new ApiError(409, 'An account with this email already exists', 'EMAIL_ALREADY_EXISTS')
  }
}

function resolveEmailVerifiedAt(emailVerified, existingEmailVerifiedAt = null) {
  if (emailVerified === undefined) return undefined
  if (emailVerified) return existingEmailVerifiedAt || new Date()
  return null
}

export async function getAdminSelf(adminId) {
  const admin = await findUserById(adminId)
  if (!admin) {
    throw new ApiError(404, 'Admin account not found', 'USER_NOT_FOUND')
  }
  return admin
}

export async function updateAdminSelf(adminId, updates) {
  await ensureEmailAvailable(updates.email, adminId)
  await ensureUsernameAvailable(updates.username, adminId)

  try {
    const updated = await updateUserByAdmin(adminId, {
      name: updates.name,
      username: updates.username,
      email: updates.email,
      phone: updates.phone,
      avatarUrl: updates.avatarUrl,
    })
    if (!updated) {
      throw new ApiError(404, 'Admin account not found', 'USER_NOT_FOUND')
    }
    return updated
  } catch (error) {
    throw mapDbError(error)
  }
}

async function getNonAdminUserOrThrow(userId, client = pool) {
  const user = await findUserById(userId, client)
  if (!user) {
    throw new ApiError(404, 'User not found', 'USER_NOT_FOUND')
  }
  if (user.role === 'ADMIN') {
    throw new ApiError(403, 'Cannot manage admin account through user endpoints', 'FORBIDDEN')
  }
  return user
}

export async function listUsers({ page = 1, limit = 10, search, status, role }) {
  const offset = (page - 1) * limit
  const { items, total } = await listUsersRepo({
    role: role || 'ATTENDEE',
    status,
    search,
    limit,
    offset,
  })
  return {
    items,
    meta: buildPaginationMeta({ total, page, limit }),
  }
}

export async function getUserById(userId) {
  return getNonAdminUserOrThrow(userId)
}

export async function createUser(payload) {
  await ensureEmailAvailable(payload.email)
  await ensureUsernameAvailable(payload.username)

  const passwordHash = await bcrypt.hash(payload.password, BCRYPT_ROUNDS)

  try {
    return await createUserRepo({
      name: payload.name,
      username: payload.username,
      email: payload.email,
      passwordHash,
      role: 'ATTENDEE',
      phone: payload.phone ?? null,
      avatarUrl: payload.avatarUrl ?? null,
      emailVerifiedAt: payload.emailVerified ? new Date() : null,
      status: payload.status ?? 'ACTIVE',
    })
  } catch (error) {
    throw mapDbError(error)
  }
}

export async function updateUser(userId, updates) {
  const existing = await getNonAdminUserOrThrow(userId)
  await ensureEmailAvailable(updates.email, userId)
  await ensureUsernameAvailable(updates.username, userId)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const updated = await updateUserByAdmin(
      userId,
      {
        name: updates.name,
        username: updates.username,
        email: updates.email,
        phone: updates.phone,
        avatarUrl: updates.avatarUrl,
        status: updates.status,
        emailVerifiedAt: resolveEmailVerifiedAt(updates.emailVerified, existing.emailVerifiedAt),
      },
      client,
    )

    if (updates.status === 'BLOCKED') {
      await revokeAllUserSessions(userId, client)
    }

    await client.query('COMMIT')
    return updated
  } catch (error) {
    await client.query('ROLLBACK')
    throw mapDbError(error)
  } finally {
    client.release()
  }
}

export async function updateUserStatus(userId, status) {
  await getNonAdminUserOrThrow(userId)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const updated = await updateUserStatusRepo(userId, status, client)
    if (status === 'BLOCKED') {
      await revokeAllUserSessions(userId, client)
    }
    await client.query('COMMIT')
    return updated
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function deleteUser(userId) {
  await getNonAdminUserOrThrow(userId)

  try {
    const deleted = await deleteUserById(userId)
    if (!deleted) {
      throw new ApiError(404, 'User not found', 'USER_NOT_FOUND')
    }
    return deleted
  } catch (error) {
    throw mapDbError(
      error,
      'Cannot delete user with existing bookings. Block the user instead.',
    )
  }
}

async function getOrganizerOrThrow(userId, client = pool) {
  const organizer = await findOrganizerById(userId, client)
  if (!organizer) {
    throw new ApiError(404, 'Organizer not found', 'ORGANIZER_NOT_FOUND')
  }
  return organizer
}

export async function listOrganizers({ page = 1, limit = 10, search, status, isVerified }) {
  const offset = (page - 1) * limit
  const { items, total } = await listOrganizersRepo({
    status,
    isVerified,
    search,
    limit,
    offset,
  })
  return {
    items,
    meta: buildPaginationMeta({ total, page, limit }),
  }
}

export async function getOrganizerById(userId) {
  return getOrganizerOrThrow(userId)
}

export async function createOrganizer(payload) {
  const slug = payload.slug || generateSlug(payload.organizationName)
  if (!slug) {
    throw new ApiError(400, 'Could not generate a valid slug from organization name', 'INVALID_SLUG')
  }

  await ensureEmailAvailable(payload.email)
  await ensureUsernameAvailable(payload.username)
  await ensureSlugAvailable(slug)

  const passwordHash = await bcrypt.hash(payload.password, BCRYPT_ROUNDS)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const user = await createUserRepo(
      {
        name: payload.name,
        username: payload.username,
        email: payload.email,
        passwordHash,
        role: 'ORGANIZER',
        phone: payload.phone ?? null,
        avatarUrl: payload.avatarUrl ?? null,
        emailVerifiedAt: payload.emailVerified ? new Date() : null,
        status: payload.status ?? 'ACTIVE',
      },
      client,
    )

    await createOrganizerProfile(
      {
        userId: user.id,
        organizerName: payload.organizerName ?? payload.name,
        organizationName: payload.organizationName,
        slug,
        bio: payload.bio ?? null,
        websiteUrl: payload.websiteUrl ?? null,
        supportEmail: payload.supportEmail ?? null,
        supportPhone: payload.supportPhone ?? null,
        logoUrl: payload.logoUrl ?? null,
        isVerified: payload.isVerified ?? false,
      },
      client,
    )

    const organizer = await findOrganizerById(user.id, client)
    await client.query('COMMIT')
    return organizer
  } catch (error) {
    await client.query('ROLLBACK')
    throw mapDbError(error)
  } finally {
    client.release()
  }
}

export async function updateOrganizer(userId, updates) {
  const existing = await getOrganizerOrThrow(userId)
  await ensureEmailAvailable(updates.email, userId)
  await ensureUsernameAvailable(updates.username, userId)
  await ensureSlugAvailable(updates.slug, userId)

  const hasUserUpdates =
    updates.name !== undefined ||
    updates.username !== undefined ||
    updates.email !== undefined ||
    updates.phone !== undefined ||
    updates.avatarUrl !== undefined ||
    updates.status !== undefined ||
    updates.emailVerified !== undefined

  const hasProfileUpdates =
    updates.organizationName !== undefined ||
    updates.organizerName !== undefined ||
    updates.slug !== undefined ||
    updates.bio !== undefined ||
    updates.websiteUrl !== undefined ||
    updates.supportEmail !== undefined ||
    updates.supportPhone !== undefined ||
    updates.logoUrl !== undefined ||
    updates.isVerified !== undefined

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    if (hasUserUpdates) {
      await updateUserByAdmin(
        userId,
        {
          name: updates.name,
          username: updates.username,
          email: updates.email,
          phone: updates.phone,
          avatarUrl: updates.avatarUrl,
          status: updates.status,
          emailVerifiedAt: resolveEmailVerifiedAt(updates.emailVerified, existing.emailVerifiedAt),
        },
        client,
      )
    }

    if (hasProfileUpdates) {
      if (existing.profile) {
        await updateOrganizerProfile(
          userId,
          {
            organizationName: updates.organizationName,
            organizerName: updates.organizerName,
            slug: updates.slug,
            bio: updates.bio,
            websiteUrl: updates.websiteUrl,
            supportEmail: updates.supportEmail,
            supportPhone: updates.supportPhone,
            logoUrl: updates.logoUrl,
            isVerified: updates.isVerified,
          },
          client,
        )
      } else {
        const orgName = updates.organizationName || existing.name
        await createOrganizerProfile(
          {
            userId,
            organizationName: orgName,
            organizerName: updates.organizerName ?? existing.name,
            slug: updates.slug || generateSlug(orgName),
            bio: updates.bio ?? null,
            websiteUrl: updates.websiteUrl ?? null,
            supportEmail: updates.supportEmail ?? null,
            supportPhone: updates.supportPhone ?? null,
            logoUrl: updates.logoUrl ?? null,
            isVerified: updates.isVerified ?? false,
          },
          client,
        )
      }
    }

    if (updates.status === 'BLOCKED') {
      await revokeAllUserSessions(userId, client)
    }

    const organizer = await findOrganizerById(userId, client)
    await client.query('COMMIT')
    return organizer
  } catch (error) {
    await client.query('ROLLBACK')
    throw mapDbError(error)
  } finally {
    client.release()
  }
}

export async function updateOrganizerStatus(userId, status) {
  await getOrganizerOrThrow(userId)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await updateUserStatusRepo(userId, status, client)
    if (status === 'BLOCKED') {
      await revokeAllUserSessions(userId, client)
    }
    const organizer = await findOrganizerById(userId, client)
    await client.query('COMMIT')
    return organizer
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function updateOrganizerVerification(userId, isVerified) {
  const existing = await getOrganizerOrThrow(userId)
  if (!existing.profile) {
    throw new ApiError(404, 'Organizer profile not found', 'ORGANIZER_PROFILE_NOT_FOUND')
  }
  await updateOrganizerVerificationRepo(userId, isVerified)
  return findOrganizerById(userId)
}

export async function deleteOrganizer(userId) {
  await getOrganizerOrThrow(userId)

  try {
    const deleted = await deleteUserById(userId) // cascades organizer_profiles
    return deleted
  } catch (error) {
    throw mapDbError(
      error,
      'Cannot delete organizer with existing events. Block the organizer instead.',
    )
  }
}