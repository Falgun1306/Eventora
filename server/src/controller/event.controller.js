import{
    fetchAvailableCities,
    fetchFeaturedEvents,
    fetchHomePageData,
    fetchPublishedEvents,
    fetchSavedEvents,
    fetchTrendingEvents,
    fetchUpcomingEvents,
    fetchEventBySlug,
    getEventSaveStatus,
    saveEvent,
    unsaveEvent,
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

export async function listMySavedEvents(req, res) {
    const { items, meta } = await fetchSavedEvents(req.user.id, req.validated.query)

    return sendSuccess(res, {
        message: 'Saved events fetched successfully',
        data: items,
        meta,
    })
}

export async function checkEventSaved(req, res) {
    const data = await getEventSaveStatus(req.user.id, req.validated.params.id)

    return sendSuccess(res, {
        message: 'Saved status fetched successfully',
        data,
    })
}

export async function saveEventHandler(req, res) {
    const data = await saveEvent(req.user.id, req.validated.params.id)

    return sendSuccess(res, {
        message: 'Event saved successfully',
        data,
    })
}

export async function unsaveEventHandler(req, res) {
    const data = await unsaveEvent(req.user.id, req.validated.params.id)

    return sendSuccess(res, {
        message: 'Event removed from saved list',
        data,
    })
}