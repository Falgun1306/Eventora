import { Router } from 'express'
import {
  cancleMyBooking,
  createBooking,
  getMyBookingreference,
  getMyDashboardSummary,
  listMyBooking,
} from '../controller/booking.controller.js'
import { asyncHandler } from '../middlewares/asyncHandler.js'
import { auth } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import {
  bookingReferenceParamSchema,
  createBookingSchema,
  listMyBookingsQuerySchema,
} from '../validators/booking.validator.js'

export const bookingRouter = Router()

bookingRouter.use(auth)

bookingRouter.get('/me/summary', asyncHandler(getMyDashboardSummary))
bookingRouter.get('/me', validate(listMyBookingsQuerySchema), asyncHandler(listMyBooking))
bookingRouter.post('/', validate(createBookingSchema), asyncHandler(createBooking))
bookingRouter.get('/:reference', validate(bookingReferenceParamSchema), asyncHandler(getMyBookingreference))
bookingRouter.post('/:reference/cancel', validate(bookingReferenceParamSchema), asyncHandler(cancleMyBooking))
