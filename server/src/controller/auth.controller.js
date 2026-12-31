import { authCookieName } from '../config/env.js'
import {
  changeUserPassword,
  loginUser,
  logoutUser,
  registerUser,
  requestPasswordReset,
  resetUserPassword,
  verifyUserEmail,
} from '../services/auth.service.js'
import { sendSuccess } from '../utility/apiResponse.js'
import { getAuthCookieOptions, getClearAuthCookieOptions } from '../utility/cookieOptions.js'

export async function register(req, res) {
  const { user, accessToken, emailVerificationToken } = await registerUser(req.body)
  res.cookie(authCookieName, accessToken, getAuthCookieOptions())

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Registration successful. Please verify your email address.',
    data: {
      user,
      token: accessToken,
      ...(emailVerificationToken ? { emailVerificationToken } : {}),
    },
  })
}

export async function login(req, res) {
  const { user, accessToken } = await loginUser(req.body)
  res.cookie(authCookieName, accessToken, getAuthCookieOptions())

  return sendSuccess(res, {
    message: 'Login successful',
    data: {
      user,
      token: accessToken,
    },
  })
}

export async function logout(req, res) {
  await logoutUser({ sessionId: req.sessionId, userId: req.user.id })
  res.clearCookie(authCookieName, getClearAuthCookieOptions())

  return sendSuccess(res, {
    message: 'Logout successful',
    data: null,
  })
}

export async function me(req, res) {
  return sendSuccess(res, {
    message: 'Authenticated user fetched successfully',
    data: { user: req.user },
  })
}

export async function verifyEmail(req, res) {
  const { user } = await verifyUserEmail(req.body)

  return sendSuccess(res, {
    message: 'Email verified successfully',
    data: { user },
  })
}

export async function forgotPassword(req, res) {
  const result = await requestPasswordReset(req.body)

  return sendSuccess(res, {
    message: 'If an account exists for that email, a password reset link has been sent.',
    data: result.resetToken ? { resetToken: result.resetToken } : null,
  })
}

export async function resetPassword(req, res) {
  await resetUserPassword(req.body)
  res.clearCookie(authCookieName, getClearAuthCookieOptions())

  return sendSuccess(res, {
    message: 'Password reset successfully. Please log in with your new password.',
    data: null,
  })
}

export async function changePassword(req, res) {
  const { user, accessToken } = await changeUserPassword({
    userId: req.user.id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  })
  res.cookie(authCookieName, accessToken, getAuthCookieOptions())

  return sendSuccess(res, {
    message: 'Password changed successfully',
    data: {
      user,
      token: accessToken,
    },
  })
}
