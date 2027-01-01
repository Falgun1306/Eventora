import {Router} from 'express'
import {
    checkEventSaved,
    getCities,
    getEventBySlug,
    getFeaturedEvents,
    getHomePage,
    getTrendingEvents,
    getUpcomingEvents,
    listEvents,
    listMySavedEvents,
    saveEventHandler,
    unsaveEventHandler,
} from '../controller/event.controller.js'
import { auth } from '../middlewares/auth.js'
import { validate } from '../middlewares/validate.js'
import {
    eventIdParamSchema,
    eventSlugParamSchema,
    homepageQuerySchema,
    homepageSectionQuerySchema,
    listEventsQuerySchema,
    listSavedEventsQuerySchema,
} from '../validators/event.validator.js'

export const eventRouter = Router();

eventRouter.get('/homepage', validate(homepageQuerySchema), getHomePage)
eventRouter.get('/featured', validate(homepageSectionQuerySchema), getFeaturedEvents)
eventRouter.get('/trending', validate(homepageSectionQuerySchema), getTrendingEvents)
eventRouter.get('/upcoming', validate(homepageSectionQuerySchema), getUpcomingEvents)
eventRouter.get('/cities', getCities)
eventRouter.get('/saved', auth, validate(listSavedEventsQuerySchema), listMySavedEvents)
eventRouter.get('/', validate(listEventsQuerySchema), listEvents)
eventRouter.get('/:id/save-status', auth, validate(eventIdParamSchema), checkEventSaved)
eventRouter.post('/:id/save', auth, validate(eventIdParamSchema), saveEventHandler)
eventRouter.delete('/:id/save', auth, validate(eventIdParamSchema), unsaveEventHandler)
eventRouter.get('/:slug', validate(eventSlugParamSchema), getEventBySlug)
