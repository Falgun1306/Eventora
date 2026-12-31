import { z } from 'zod'

export const emailSchema = z.email('Please provide a valid email address').trim().toLowerCase().max(255)
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters long')
  .max(50, 'Username must be at most 50 characters long')
  .regex(
    /^[a-z0-9._-]+$/,
    'Username may only contain lowercase letters, numbers, dots, underscores, and hyphens',
  )

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must be at most 128 characters long')

export const registerSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100),
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    phone: z.string().trim().min(7).max(20).optional(),
    avatarUrl: z.url('Avatar URL must be a valid URL').max(500).optional(),
  }),
}

export const loginSchema = {
  body: z
    .object({
      identifier: z.string().trim().toLowerCase().min(1).max(255).optional(),
      email: z.string().trim().toLowerCase().min(1).max(255).optional(),
      username: z.string().trim().toLowerCase().min(1).max(50).optional(),
      password: z.string().min(1, 'Password is required').max(128),
    })
    .refine((data) => Boolean(data.identifier || data.email || data.username), {
      message: 'Please provide an email, username, or identifier',
      path: ['identifier'],
    }),
}

export const verifyEmailSchema = {
  body: z.object({
    token: z.string().trim().min(10, 'Verification token is required').max(256),
  }),
}

export const forgotPasswordSchema = {
  body: z.object({
    email: emailSchema,
  }),
}

export const resetPasswordSchema = {
  body: z.object({
    token: z.string().trim().min(10, 'Reset token is required').max(256),
    newPassword: passwordSchema,
  }),
}

export const changePasswordSchema = {
  body: z
    .object({
      currentPassword: z.string().min(1, 'Current password is required').max(128),
      newPassword: passwordSchema,
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
      message: 'New password must be different from current password',
      path: ['newPassword'],
    }),
}
