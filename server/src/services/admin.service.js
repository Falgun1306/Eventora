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

