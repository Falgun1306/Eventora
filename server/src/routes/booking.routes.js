import { Router } from 'express'
import {
  cancleMyBooking,
  createBooking,
  getMyBookingreference,
  getMyDashboardSummary,
  listMyBooking,
} from '../controller/booking.controller.js'
import { auth } from '../middlewares/auth.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  bookingReferenceParamSchema,
  createBookingSchema,
  listMyBookingsQuerySchema,
} from '../validators/booking.validator.js'

export const bookingRouter = Router()

bookingRouter.use(auth)

bookingRouter.get('/me/summary', getMyDashboardSummary)
bookingRouter.get('/me', validate(listMyBookingsQuerySchema), listMyBooking)
bookingRouter.post('/', authorize('ATTENDEE', 'ORGANIZER'), validate(createBookingSchema), createBooking)
bookingRouter.get('/:reference', validate(bookingReferenceParamSchema), getMyBookingreference)
bookingRouter.post('/:reference/cancel', validate(bookingReferenceParamSchema), cancleMyBooking)
