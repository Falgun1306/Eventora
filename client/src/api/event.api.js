import api from './apiClient.js'

function cleanParams(params = {}) {
    return Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
    )
}

export async function getHomePageEvents({ city, limit = 4 } = {}, { signal } = {}) {
    const res = await api.get('/events/homepage', {
        params: cleanParams({ city, limit }),
        signal,
    })
    return res.data
}

export async function getTrendingEvents({ city, limit = 4 } = {}, { singal } = {}) {

}
export async function getUpComingEvents({ city, limit = 4 } = {}, { singal } = {}) {

}
export async function getFeaturedEvents({ city, limit = 4 } = {}, { singal } = {}) {

}
export async function getAvailableCities({ city, limit = 4 } = {}, { singal } = {}) {

}
export async function listEvents(filters = {}, { signal } = {}) {
    const res = await api.get('/events', {
        params: cleanParams(filters),
        signal,
    })
    return {
        items: res.data ?? [],
        meta: res.meta ?? null,
    }
}
