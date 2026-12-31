import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
    timeout: 10000,
});

api.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
            return Promise.reject(error);
        }

        if (error.code === 'ECONNABORTED') {
            return Promise.reject({
                message: 'Request timed out. Please try again.',
                code: 'TIMEOUT',
                details: null,
                status: null,
                requestId: null,
            })
        }

        if (!error.response) {
            return Promise.reject({
                message: 'Unable to reach the server. Please check your connection.',
                code: 'NETWORK_ERROR',
                details: null,
                status: null,
                requestId: null,
            });
        }

        const data = error.response?.data;

        const formattedError = {
            message: data?.message || error.message || "Something went wrong",
            code: data?.error?.code || null,
            details: data?.error?.details || null,
            status: error.response?.status || null,
        };

        return Promise.reject(formattedError);
    }
)

export default api;
