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
import { asyncHandler } from '../middlewares/asyncHandler.js'
import { validate } from '../middlewares/validate.js'
import { 
    eventSlugParamSchema,
    homepageQuerySchema, 
    homepageSectionQuerySchema, 
    listEventsQuerySchema 
} from '../validators/event.validator.js'

export const eventRouter = Router();

eventRouter.get('/homepage', validate(homepageQuerySchema), asyncHandler(getHomePage))
eventRouter.get('/featured', validate(homepageSectionQuerySchema), asyncHandler(getFeaturedEvents))
eventRouter.get('/trending', validate(homepageSectionQuerySchema), asyncHandler(getTrendingEvents))
eventRouter.get('/upcoming', validate(homepageSectionQuerySchema), asyncHandler(getUpcomingEvents))
eventRouter.get('/cities', asyncHandler(getCities))
eventRouter.get('/', validate(listEventsQuerySchema), asyncHandler(listEvents))
eventRouter.get('/:slug', validate(eventSlugParamSchema), asyncHandler(getEventBySlug))
