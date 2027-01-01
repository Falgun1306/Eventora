import { z } from 'zod'

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Slug must be at least 2 characters long')
  .max(250, 'Slug must be at most 250 characters long')
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug may only contain lowercase letters, numbers, and hyphens',
  )

const isoDateTimeSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Please provide a valid date and time',
  })

const timeOfDaySchema = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be in HH:MM (24-hour) format')

const urlNullableSchema = z.union([z.url('Must be a valid URL').max(500), z.null()])

const queryBooleanSchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true')

const eventStatusEnum = z.enum(['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED'])
const eventApprovalStatusEnum = z.enum(['NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'])

export const inlineVenueSchema = z.object({
  name: z.string().trim().min(2, 'Venue name must be at least 2 characters long').max(200),
  addressLine: z.string().trim().max(500).optional(),
  city: z.string().trim().min(2, 'City must be at least 2 characters long').max(100),
  state: z.string().trim().max(100).optional(),
  country: z.string().trim().min(2).max(100).default('India'),
  postalCode: z.string().trim().max(20).optional(),
  capacity: z.coerce.number().int().min(1).max(1000000).optional(),
})

export const ticketTypeSchema = z
  .object({
    id: z.uuid('Invalid ticket type ID').optional(),
    name: z.string().trim().min(1, 'Ticket name is required').max(100),
    description: z.union([z.string().trim().max(500), z.null()]).optional(),
    pricePaise: z.coerce.number().int().min(0, 'Price cannot be negative').max(100000000),
    totalQuantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(1000000),
    saleStart: isoDateTimeSchema,
    saleEnd: isoDateTimeSchema,
  })
  .refine((data) => new Date(data.saleEnd).getTime() > new Date(data.saleStart).getTime(), {
    message: 'Sale end must be after sale start',
    path: ['saleEnd'],
  })

export const speakerSchema = z.object({
  name: z.string().trim().min(2, 'Speaker name must be at least 2 characters long').max(150),
  title: z.union([z.string().trim().max(150), z.null()]).optional(),
  company: z.union([z.string().trim().max(150), z.null()]).optional(),
  bio: z.union([z.string().trim().max(2000), z.null()]).optional(),
  avatarUrl: urlNullableSchema.optional(),
})

export const scheduleItemSchema = z
  .object({
    startTime: timeOfDaySchema,
    endTime: timeOfDaySchema,
    title: z.string().trim().min(2, 'Session title must be at least 2 characters long').max(200),
    description: z.union([z.string().trim().max(1000), z.null()]).optional(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: 'Session end time must be after start time',
    path: ['endTime'],
  })

function hasUniqueNormalized(items, key) {
  if (!Array.isArray(items)) return true
  const seen = new Set()
  for (const item of items) {
    const normalized = String(item[key] || '').trim().toLowerCase()
    if (seen.has(normalized)) return false
    seen.add(normalized)
  }
  return true
}

function addCreateLocationAndDateIssues(data, ctx) {
  if (new Date(data.endTime).getTime() <= new Date(data.startTime).getTime()) {
    ctx.addIssue({
      code: 'custom',
      path: ['endTime'],
      message: 'End time must be after start time',
    })
  }

  if (data.isOnline) {
    if (data.venueId || data.newVenue) {
      ctx.addIssue({
        code: 'custom',
        path: ['venueId'],
        message: 'Online events cannot have a venue',
      })
    }
  } else {
    const hasExisting = Boolean(data.venueId)
    const hasNew = Boolean(data.newVenue)
    if (!hasExisting && !hasNew) {
      ctx.addIssue({
        code: 'custom',
        path: ['venueId'],
        message: 'Select an existing venue or provide a new venue for in-person events',
      })
    }
    if (hasExisting && hasNew) {
      ctx.addIssue({
        code: 'custom',
        path: ['newVenue'],
        message: 'Provide either an existing venueId or a newVenue, not both',
      })
    }
  }

  if (!hasUniqueNormalized(data.ticketTypes, 'name')) {
    ctx.addIssue({
      code: 'custom',
      path: ['ticketTypes'],
      message: 'Duplicate ticket type names are not allowed',
    })
  }

  if (!hasUniqueNormalized(data.speakers, 'name')) {
    ctx.addIssue({
      code: 'custom',
      path: ['speakers'],
      message: 'Duplicate speaker names are not allowed',
    })
  }
}

function addUpdateLocationAndDateIssues(data, ctx) {
  if (data.startTime && data.endTime) {
    if (new Date(data.endTime).getTime() <= new Date(data.startTime).getTime()) {
      ctx.addIssue({
        code: 'custom',
        path: ['endTime'],
        message: 'End time must be after start time',
      })
    }
  }

  if (data.isOnline === true && (data.venueId || data.newVenue)) {
    ctx.addIssue({
      code: 'custom',
      path: ['venueId'],
      message: 'Online events cannot have a venue',
    })
  }

  if (data.venueId && data.newVenue) {
    ctx.addIssue({
      code: 'custom',
      path: ['newVenue'],
      message: 'Provide either an existing venueId or a newVenue, not both',
    })
  }

  if (data.isOnline === false && !data.venueId && !data.newVenue) {
    ctx.addIssue({
      code: 'custom',
      path: ['venueId'],
      message: 'Provide an existing venueId or a newVenue when switching to in-person',
    })
  }

  if (data.ticketTypes && !hasUniqueNormalized(data.ticketTypes, 'name')) {
    ctx.addIssue({
      code: 'custom',
      path: ['ticketTypes'],
      message: 'Duplicate ticket type names are not allowed',
    })
  }

  if (data.speakers && !hasUniqueNormalized(data.speakers, 'name')) {
    ctx.addIssue({
      code: 'custom',
      path: ['speakers'],
      message: 'Duplicate speaker names are not allowed',
    })
  }
}

const baseCreateFields = {
  categoryId: z.uuid('Invalid category ID'),
  title: z.string().trim().min(3, 'Title must be at least 3 characters long').max(200),
  slug: slugSchema.optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters long').max(10000),
  highlights: z.array(z.string().trim().min(1).max(200)).max(12).default([]),
  bannerUrl: z.url('Banner URL must be a valid URL').max(500).optional(),
  startTime: isoDateTimeSchema,
  endTime: isoDateTimeSchema,
  timezone: z.string().trim().min(2).max(100).default('Asia/Kolkata'),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1').max(1000000),
  isOnline: z.boolean().default(false),
  venueId: z.uuid('Invalid venue ID').optional(),
  newVenue: inlineVenueSchema.optional(),
  ticketTypes: z.array(ticketTypeSchema).min(1, 'At least one ticket type is required').max(20),
  speakers: z.array(speakerSchema).max(30).default([]),
  schedule: z.array(scheduleItemSchema).max(50).default([]),
}

const baseUpdateFields = {
  categoryId: z.uuid('Invalid category ID').optional(),
  title: z.string().trim().min(3, 'Title must be at least 3 characters long').max(200).optional(),
  slug: slugSchema.optional(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters long').max(10000).optional(),
  highlights: z.array(z.string().trim().min(1).max(200)).max(12).optional(),
  bannerUrl: urlNullableSchema.optional(),
  startTime: isoDateTimeSchema.optional(),
  endTime: isoDateTimeSchema.optional(),
  timezone: z.string().trim().min(2).max(100).optional(),
  capacity: z.coerce.number().int().min(1).max(1000000).optional(),
  isOnline: z.boolean().optional(),
  venueId: z.uuid('Invalid venue ID').optional(),
  newVenue: inlineVenueSchema.optional(),
  ticketTypes: z.array(ticketTypeSchema).min(1, 'At least one ticket type is required').max(20).optional(),
  speakers: z.array(speakerSchema).max(30).optional(),
  schedule: z.array(scheduleItemSchema).max(50).optional(),
}

const atLeastOneField = (obj) => Object.keys(obj).length > 0
const emptyUpdateMsg = { message: 'At least one field must be provided to update' }

/* ------------------------------ Shared ------------------------------------ */

export const eventIdParamSchema = {
  params: z.object({
    id: z.uuid('Invalid event ID'),
  }),
}

export const listManagedEventsQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    search: z.string().trim().max(150).optional(),
    status: eventStatusEnum.optional(),
    approvalStatus: eventApprovalStatusEnum.optional(),
    categoryId: z.uuid('Invalid category ID').optional(),
    organizerId: z.uuid('Invalid organizer ID').optional(),
    isFeatured: queryBooleanSchema.optional(),
  }),
}

/* ------------------------------ Organizer --------------------------------- */

export const createOrganizerEventSchema = {
  body: z.object(baseCreateFields).superRefine(addCreateLocationAndDateIssues),
}

export const updateOrganizerEventSchema = {
  params: eventIdParamSchema.params,
  body: z
    .object(baseUpdateFields)
    .refine(atLeastOneField, emptyUpdateMsg)
    .superRefine(addUpdateLocationAndDateIssues),
}

/* ------------------------------ Admin ------------------------------------- */

export const createAdminEventSchema = {
  body: z
    .object({
      ...baseCreateFields,
      organizerId: z.uuid('Invalid organizer ID'),
      status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
      isFeatured: z.boolean().default(false),
    })
    .superRefine(addCreateLocationAndDateIssues),
}

export const updateAdminEventSchema = {
  params: eventIdParamSchema.params,
  body: z
    .object({
      ...baseUpdateFields,
      organizerId: z.uuid('Invalid organizer ID').optional(),
      status: eventStatusEnum.optional(),
      isFeatured: z.boolean().optional(),
      cancellationReason: z.union([z.string().trim().max(1000), z.null()]).optional(),
    })
    .refine(atLeastOneField, emptyUpdateMsg)
    .superRefine(addUpdateLocationAndDateIssues),
}

/* ------------------------------ Workflow Actions -------------------------- */

export const rejectEventSchema = {
  params: eventIdParamSchema.params,
  body: z.object({
    rejectionReason: z
      .string()
      .trim()
      .min(5, 'Please provide a clear rejection reason (at least 5 characters)')
      .max(1000),
  }),
}

export const cancelEventSchema = {
  params: eventIdParamSchema.params,
  body: z.object({
    cancellationReason: z.string().trim().max(1000).optional(),
  }),
}

export const updateEventStatusSchema = {
  params: eventIdParamSchema.params,
  body: z.object({
    status: eventStatusEnum,
    cancellationReason: z.string().trim().max(1000).optional(),
  }),
}

export const updateEventFeaturedSchema = {
  params: eventIdParamSchema.params,
  body: z.object({
    isFeatured: z.boolean(),
  }),
}
