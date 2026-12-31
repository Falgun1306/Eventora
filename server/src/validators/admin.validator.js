import { z } from 'zod';
import { emailSchema, passwordSchema, usernameSchema } from './auth.validator.js';

const phoneNullableSchema = z.union([z.string().trim().min(7).max(20), z.null()])

const urlNullableSchema = z.union([z.url('Must be a valid URL').max(500), z.null()])
const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Slug must be at least 2 characters long')
  .max(180)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers, and hyphens')

const nonAdminRoleEnum = z.enum(['ATTENDEE', 'ORGANIZER'])
const statusEnum = z.enum(['ACTIVE', 'BLOCKED'])

const queryBooleanSchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')

const paginationFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(100).optional(),
  status: statusEnum.optional(),
}

const atLeastOneField = (obj) => Object.keys(obj).length > 0
const emptyUpdateMsg = { message: 'At least one field must be provided to update' }

export const idParamSchema = {
  params: z.object({
    id: z.uuid('Invalid user ID'),
  }),
}

export const updateStatusSchema = {
  params: idParamSchema.params,
  body: z.object({
    status: statusEnum,
  }),
}

export const updateOrganizerVerificationSchema = {
  params: idParamSchema.params,
  body: z.object({
    isVerified: z.boolean(),
  }),
}

export const updateAdminSelfSchema = {
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100).optional(),
      username: usernameSchema.optional(),
      email: emailSchema.optional(),
      phone: phoneNullableSchema.optional(),
      avatarUrl: urlNullableSchema.optional(),
    })
    .refine(atLeastOneField, emptyUpdateMsg),
}

export const listUsersQuerySchema = {
  query: z.object({
    ...paginationFields,
    role: nonAdminRoleEnum.optional(),
  }),
}

export const createUserSchema = {
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100),
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    role: z.literal('ATTENDEE').default('ATTENDEE'),
    phone: z.string().trim().min(7).max(20).optional(),
    avatarUrl: z.url('Avatar URL must be a valid URL').max(500).optional(),
    emailVerified: z.boolean().default(true),
    status: statusEnum.default('ACTIVE'),
  }),
}

export const updateUserSchema = {
  params: idParamSchema.params,
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100).optional(),
      username: usernameSchema.optional(),
      email: emailSchema.optional(),
      phone: phoneNullableSchema.optional(),
      avatarUrl: urlNullableSchema.optional(),
      status: statusEnum.optional(),
      emailVerified: z.boolean().optional(),
    })
    .refine(atLeastOneField, emptyUpdateMsg),
}

export const listOrganizersQuerySchema = {
  query: z.object({
    ...paginationFields,
    isVerified: queryBooleanSchema.optional(),
  }),
}

export const createOrganizerSchema = {
  body: z.object({
    // User account fields
    name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100),
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    phone: z.string().trim().min(7).max(20).optional(),
    avatarUrl: z.url('Avatar URL must be a valid URL').max(500).optional(),
    emailVerified: z.boolean().default(true),
    status: statusEnum.default('ACTIVE'),

    // Organizer profile fields
    organizationName: z
      .string()
      .trim()
      .min(2, 'Organization name must be at least 2 characters long')
      .max(150),
    organizerName: z.string().trim().min(2).max(150).optional(),
    slug: slugSchema.optional(),
    bio: z.string().trim().max(2000).optional(),
    websiteUrl: z.url('Website URL must be a valid URL').max(500).optional(),
    supportEmail: emailSchema.optional(),
    supportPhone: z.string().trim().min(7).max(20).optional(),
    logoUrl: z.url('Logo URL must be a valid URL').max(500).optional(),
    isVerified: z.boolean().default(false),
  }),
}

export const updateOrganizerSchema = {
  params: idParamSchema.params,
  body: z
    .object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters long').max(100).optional(),
      username: usernameSchema.optional(),
      email: emailSchema.optional(),
      phone: phoneNullableSchema.optional(),
      avatarUrl: urlNullableSchema.optional(),
      status: statusEnum.optional(),
      emailVerified: z.boolean().optional(),

      organizationName: z.string().trim().min(2).max(150).optional(),
      organizerName: z.union([z.string().trim().min(2).max(150), z.null()]).optional(),
      slug: slugSchema.optional(),
      bio: z.union([z.string().trim().max(2000), z.null()]).optional(),
      websiteUrl: urlNullableSchema.optional(),
      supportEmail: z.union([emailSchema, z.null()]).optional(),
      supportPhone: phoneNullableSchema.optional(),
      logoUrl: urlNullableSchema.optional(),
      isVerified: z.boolean().optional(),
    })
    .refine(atLeastOneField, emptyUpdateMsg),
}