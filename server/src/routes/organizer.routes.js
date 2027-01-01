import { Router } from 'express'
import {
  cancelOrganizerEvent,
  createOrganizerEvent,
  deleteOrganizerEvent,
  getOrganizerEventById,
  listCategories,
  listOrganizerEvents,
  listVenues,
  submitOrganizerEvent,
  updateOrganizerEvent,
} from '../controller/eventManage.controller.js'
import { auth } from '../middlewares/auth.js'
import { authorize } from '../middlewares/authorize.js'
import { validate } from '../middlewares/validate.js'
import {
  cancelEventSchema,
  createOrganizerEventSchema,
  eventIdParamSchema,
  listManagedEventsQuerySchema,
  updateOrganizerEventSchema,
} from '../validators/eventManage.validator.js'

export const organizerRouter = Router()

organizerRouter.use(auth, authorize('ORGANIZER'))

/* ------------------------------ Dropdown Helpers -------------------------- */
organizerRouter.get('/categories', listCategories)
organizerRouter.get('/venues', listVenues)

/* ------------------------------ Own Events CRUD --------------------------- */
organizerRouter.get('/events', validate(listManagedEventsQuerySchema), listOrganizerEvents)
organizerRouter.post('/events', validate(createOrganizerEventSchema), createOrganizerEvent)
organizerRouter.get('/events/:id', validate(eventIdParamSchema), getOrganizerEventById)
organizerRouter.patch('/events/:id', validate(updateOrganizerEventSchema), updateOrganizerEvent)
organizerRouter.post('/events/:id/submit', validate(eventIdParamSchema), submitOrganizerEvent)
organizerRouter.patch('/events/:id/cancel', validate(cancelEventSchema), cancelOrganizerEvent)
organizerRouter.delete('/events/:id', validate(eventIdParamSchema), deleteOrganizerEvent)
