import { z } from 'zod'

const citySchema = z.string().trim().min(1).max(100).optional()

const dateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Please provide a valid calendar date',
  })
  .optional()

const sectionLimitSchema = z.coerce.number().int().min(1).max(20).default(4)

export const listEventsQuerySchema = {
  query: z.object({
    q: z.string().trim().min(1).max(150).optional(),
    category: z
      .string()
      .trim()
      .toLowerCase()
      .min(1)
      .max(120)
      .regex(/^[a-z0-9-]+$/, 'Invalid category slug')
      .optional(),
    city: citySchema,
    date: dateSchema,
    online: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
    sort: z
      .enum(['soonest', 'trending', 'price_asc', 'price_desc'])
      .default('soonest'),
  }),
}

export const homepageQuerySchema = {
  query: z.object({
    city: citySchema,
    limit: sectionLimitSchema,
  }),
}

export const homepageSectionQuerySchema = {
  query: z.object({
    city: citySchema,
    limit: sectionLimitSchema,
  }),
}

export const eventSlugParamSchema = {
  params: z.object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, 'Event slug is required')
      .max(250, 'Event slug is too long')
      .regex(/^[a-z0-9-]+$/, 'Invalid event slug'),
  }),
}

export const eventIdParamSchema = {
  params: z.object({
    id: z.uuid('Invalid event ID'),
  }),
}

export const listSavedEventsQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
}