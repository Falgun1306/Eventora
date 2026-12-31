import { randomBytes } from 'node:crypto'
import {
  cancelBookingWithTransaction,
  createBookingWithTransaction,
  expireStalePendingBookings,
  findUserBookingByReference,
  findUserBookings,
  getUserDashboardSummary,
} from '../repositories/booking.repository.js'
import { ApiError } from '../utility/apiError.js'

function generateBookingReference() {
  const datePart = new Date().toISOString().slice(0, 10).replaceAll('-', '')
  const randomPart = randomBytes(4).toString('hex').toUpperCase()
  return `EVT-${datePart}-${randomPart}`
}

export async function fetchUserDashboardSummary(userId) {
  await expireStalePendingBookings({ userId })

  const [stats, upcomingResult, pendingResult] = await Promise.all([
    getUserDashboardSummary(userId),
    findUserBookings({ userId, bucket: 'upcoming', page: 1, limit: 1 }),
    findUserBookings({ userId, bucket: 'pending', page: 1, limit: 5 }),
  ])

  return {
    stats,
    nextUpcoming: upcomingResult.items[0] || null,
    pendingBookings: pendingResult.items,
  }
}

export async function fetchUserBookings(
  userId,
  { bucket = 'upcoming', page = 1, limit = 10 } = {},
) {
  await expireStalePendingBookings({ userId })

  const { items, total } = await findUserBookings({
    userId,
    bucket,
    page,
    limit,
  })

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  }
}

export async function fetchUserBookingByReference(userId, reference) {
  await expireStalePendingBookings({ userId })

  const booking = await findUserBookingByReference(userId, reference)
  if (!booking) {
    throw new ApiError(404, 'Booking not found', 'BOOKING_NOT_FOUND')
  }

  return booking
}

export async function createUserBooking(userId, { eventId, items }) {
  const uniqueIds = new Set(items.map((item) => item.ticketTypeId))
  if (uniqueIds.size !== items.length) {
    throw new ApiError(
      400,
      'Duplicate ticket types are not allowed in the same booking',
      'DUPLICATE_TICKET_TYPE',
    )
  }

  // Since no payment gateway is connected yet, confirm bookings immediately.
  // When adding payments, change `status` to 'PENDING' and pass a 15-min `expiresAt`.
  return createBookingWithTransaction({
    userId,
    eventId,
    items,
    bookingReference: generateBookingReference(),
    status: 'CONFIRMED',
    expiresAt: null,
  })
}

export async function cancelUserBooking(userId, reference) {
  await expireStalePendingBookings({ userId })
  return cancelBookingWithTransaction({ userId, reference })
}
