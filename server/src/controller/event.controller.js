import{
    fetchAvailableCities,
    fetchFeaturedEvents,
    fetchHomePageData,
    fetchPublishedEvents,
    fetchTrendingEvents,
    fetchUpcomingEvents,
    fetchEventBySlug

} from '../services/event.service.js'
import { sendSuccess } from "../utility/apiResponse.js";

export async function getHomePage(req, res){
    const data = await fetchHomePageData(req.validated.query)

    return sendSuccess(res, {
        message: 'Homepage events fetched successfully',
        data,
    })
}

export async function getFeaturedEvents(req, res){
    const events = await fetchFeaturedEvents(req.validated.query)

    return sendSuccess(res, {
        message: 'Featured events fetched successfully',
        data: events,
    })
}

export async function getTrendingEvents(req, res){
    const events = await fetchTrendingEvents(req.validated.query)

    return sendSuccess(res, {
        message: 'Trending events fetched successfully',
        data: events,
    })
}

export async function getUpcomingEvents(req, res){
    const events = await fetchUpcomingEvents(req.validated.query)

    return sendSuccess(res, {
        message: 'Upcoming events fetched successfully',
        data: events,
    })
}

export async function getCities(_req, res){
    const cities = await fetchAvailableCities()

    return sendSuccess(res, {
        message: 'Cities fetched successfully',
        data: cities,
    })
}

export async function listEvents(req, res) {
  const { items, meta } = await fetchPublishedEvents(req.validated.query)

  return sendSuccess(res, {
    message: 'Events fetched successfully',
    data: items,
    meta,
  })
}

export async function getEventBySlug(req, res){
    const {slug} = req.validated.params;

    const data = await fetchEventBySlug(slug);

    return sendSuccess(res,{
        message: 'Event fetched successfully',
        data
    })
}