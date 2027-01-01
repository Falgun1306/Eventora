import {Router} from 'express'
import {
    getCities,
    getEventBySlug,
    getFeaturedEvents,
    getHomePage,
    getTrendingEvents,
    getUpcomingEvents,
    listEvents
} from '../controller/event.controller.js'
import { validate } from '../middlewares/validate.js'
import { 
    eventSlugParamSchema,
    homepageQuerySchema, 
    homepageSectionQuerySchema, 
    listEventsQuerySchema 
} from '../validators/event.validator.js'

export const eventRouter = Router();

eventRouter.get('/homepage', validate(homepageQuerySchema), getHomePage)
eventRouter.get('/featured', validate(homepageSectionQuerySchema), getFeaturedEvents)
eventRouter.get('/trending', validate(homepageSectionQuerySchema), getTrendingEvents)
eventRouter.get('/upcoming', validate(homepageSectionQuerySchema), getUpcomingEvents)
eventRouter.get('/cities', getCities)
eventRouter.get('/', validate(listEventsQuerySchema), listEvents)
eventRouter.get('/:slug', validate(eventSlugParamSchema), getEventBySlug)
