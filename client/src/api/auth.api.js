import api from './apiClient.js'

function cleanPayload(payload = {}) {
    return Object.fromEntries(
        Object.entries(payload).filter(([, value]) => value !== undefined && value !== null && value !== '')
    )
}

export async function registerUser({ name, username, email, password, phone, avatarUrl }) {
    const body = cleanPayload({ name, username, email, password, phone, avatarUrl })
    const res = await api.post('/auth/register', body)
    return res.data
}

export async function loginUser({ email, username, password }) {
    const body = cleanPayload({ email, username, password })
    const res = await api.post('/auth/login', body)
    return res.data
}

export async function logoutUser() {
    const res = await api.post('/auth/logout')
    return res.data
}

export async function getCurrentUser({ signal } = {}) {
    const res = await api.get('/auth/me', { signal })
    return res.data
}

export async function changePassword({ currentPassword, newPassword }) {
    const res = await api.patch('/auth/change-password', { currentPassword, newPassword })
    return res.data
}