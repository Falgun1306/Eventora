import { z } from 'zod'

const bookingItemSchema = z.object({
  ticketTypeId: z.uuid('Invalid ticket type ID'),
  quantity: z.coerce
    .number()
    .int('Quantity must be a whole number')
    .min(1, 'Quantity must be at least 1')
    .max(20, 'Maximum 20 tickets per ticket type'),
})

export const listMyBookingsQuerySchema = {
  query: z.object({
    bucket: z
      .enum(['upcoming', 'past', 'pending', 'cancelled', 'all'])
      .default('upcoming'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
}

export const bookingReferenceParamSchema = {
  params: z.object({
    reference: z
      .string()
      .trim()
      .toUpperCase()
      .min(1, 'Booking reference is required')
      .max(64, 'Booking reference is too long')
      .regex(/^[A-Z0-9-]+$/, 'Invalid booking reference'),
  }),
}

export const createBookingSchema = {
  body: z
    .object({
      eventId: z.uuid('Invalid event ID'),
      items: z
        .array(bookingItemSchema)
        .min(1, 'Please select at least one ticket')
        .max(10, 'Too many ticket types in a single booking'),
    })
    .refine(
      (data) => {
        const ids = data.items.map((item) => item.ticketTypeId)
        return new Set(ids).size === ids.length
      },
      {
        message: 'Duplicate ticket types are not allowed in the same booking',
        path: ['items'],
      },
    ),
}
