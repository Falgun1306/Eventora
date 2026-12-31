import {findAllCategories} from '../repositories/category.repository.js'
import {
    findAvailableCities,
    findFeaturedEvents,
    findPublishedEventBySlug,
    findPublishedEvents,
    findRelatedEvents,
    findTrendingEvents,
    findUpcomingEvents
} from '../repositories/event.repository.js'
import { ApiError } from '../utility/apiError.js'

export async function fetchHomePageData({city, limit=4} = {}){
    const [featured, trending, upcoming, categories, cities] = await Promise.all([
        findFeaturedEvents({city, limit}),
        findTrendingEvents({city, limit}),
        findUpcomingEvents({city, limit}),
        findAllCategories(),
        findAvailableCities()
    ])

    return{
        featured,
        trending,
        upcoming,
        categories,
        cities,
    }
}

export async function fetchFeaturedEvents({city, limit=4} = {}){
    return findFeaturedEvents({city, limit})
}

export async function fetchTrendingEvents({city, limit=4} = {}){
    return findTrendingEvents({city, limit})
}

export async function fetchUpcomingEvents({city, limit=4} = {}){
    return findUpcomingEvents({city, limit})
}

export async function fetchAvailableCities(){
    return findAvailableCities()
}

export async function fetchPublishedEvents({
    q,
    category,
    city,
    date,
    online,
    page = 1,
    limit = 12,
    sort = 'soonest',
    } = {}){ 
    const {items, total} = await findPublishedEvents({
        q,
        category,
        city,
        date,
        online,
        page,
        limit,
        sort
    })

    return{
        items,
        meta:{
            page,
            limit,
            total,
            totalPages: Math.ceil(total/limit) || 1,
        },
    }
}

export async function fetchEventBySlug(slug) {
    const event = await findPublishedEventBySlug(slug)

    if (!event) {
        throw new ApiError(404, 'Event not found', 'EVENT_NOT_FOUND')
    }

    const relatedEvents = await findRelatedEvents({
        categoryId: event.category.id,
        excludeEventId: event.id,
        limit: 4,
    })

    return {
        event,
        relatedEvents,
    }
}

