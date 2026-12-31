import { findUserByUsername, updateUserProfile } from '../repositories/user.repository.js'
import { ApiError } from '../utility/apiError.js'

export async function updateMyProfile(userId, updates) {
  if (updates.username !== undefined) {
    const existing = await findUserByUsername(updates.username)
    if (existing && existing.id !== userId) {
      throw new ApiError(409, 'This username is already taken', 'USERNAME_ALREADY_EXISTS')
    }
  }

  try {
    const user = await updateUserProfile(userId, updates)
    if (!user) {
      throw new ApiError(404, 'User not found', 'USER_NOT_FOUND')
    }
    return user
  } catch (error) {
    if (error?.code === '23505' && error.constraint === 'users_username_key') {
      throw new ApiError(409, 'This username is already taken', 'USERNAME_ALREADY_EXISTS')
    }
    throw error
  }
}
