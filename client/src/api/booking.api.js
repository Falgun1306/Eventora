import api from './apiClient.js'

export async function createBooking({ eventId, items }) {
  const res = await api.post('/bookings', { eventId, items })
  return res.data
}
