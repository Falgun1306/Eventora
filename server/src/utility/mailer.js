import { clientUrl } from '../config/env.js'

export function sendVerificationEmail({ email, token }) {
  const verifyUrl = `${clientUrl}/verify-email?token=${encodeURIComponent(token)}`
  console.log(`[MAIL:DEV] Email verification for ${email}: ${verifyUrl}`)
  return { verifyUrl }
}

export function sendPasswordResetEmail({ email, token }) {
  const resetUrl = `${clientUrl}/reset-password?token=${encodeURIComponent(token)}`
  console.log(`[MAIL:DEV] Password reset for ${email}: ${resetUrl}`)
  return { resetUrl }
}
