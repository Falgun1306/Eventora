import { z } from 'zod'
import { usernameSchema } from './auth.validator.js'

export const updateProfileSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100).optional(),
      username: usernameSchema.optional(),
      phone: z.union([z.string().trim().min(7).max(20), z.null()]).optional(),
      avatarUrl: z.union([z.url('Avatar URL must be a valid URL').max(500), z.null()]).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided to update',
    }),
}
