import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { getHomePageEvents } from '../api/event.api.js'

const INITIAL_DATA = {
    featured: [],
    trending: [],
    upcoming: [],
    categories: [],
    cities: [],
}

export function useHomePage({ city = '', limit = 4 } = {}) {
    const [data, setData] = useState(INITIAL_DATA);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    const refetch = useCallback(() => {
        setRetryCount((prevCount) => prevCount + 1);
    }, []);



    useEffect(() => {
        const controller = new AbortController();

        async function loadHomePage() {
            setIsLoading(true);
            setError(null);

            try {
                const result = await getHomePageEvents(
                    { city, limit },
                    { signal: controller.signal }
                );

                setData({
                    featured: result?.featured ?? [],
                    trending: result?.trending ?? [],
                    upcoming: result?.upcoming ?? [],
                    categories: result?.categories ?? [],
                    cities: result?.cities ?? [],
                });
            } catch (err) {
                if (axios.isCancel(err) || err?.code === 'ERR_CANCELED') {
                    return;
                }
                setError(err?.message || 'Failed to load homepage events');
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }

        loadHomePage();

        return () => controller.abort();
    }, [city, limit, retryCount]);

    return {
        ...data,
        isLoading,
        error,
        refetch,
    };
}