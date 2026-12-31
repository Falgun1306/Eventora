import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { listEvents } from "../api/event.api.js";

const INITIAL_META = {
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
}

export function useEvents({
    q = '',
    category = '',
    city = '',
    date = '',
    online = '',
    sort = 'soonest',
    page = 1,
    limit = 12,
} = {}) {
    
    const [events, setEvents] = useState([]);
    const[meta, setMeta] = useState(INITIAL_META);
    const[isLoading, setIsLoading] = useState(true);
    const[error, setError] = useState(null);
    const[retryCount, setRetryCount] = useState(0);

    const refetch = useCallback(() => {
        setRetryCount((prevCount) => prevCount + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        async function loadEvents() {
            setIsLoading(true);
            setError(null);

            try {
                const result = await listEvents(
                    { q, category, city, date, online, sort, page, limit },
                    { signal: controller.signal },
                );

                setEvents(result?.items ?? []);
                setMeta(result?.meta ?? INITIAL_META);
            } catch (err) {
                if (axios.isCancel(err) || err?.code === 'ERR_CANCELED') {
                    return;
                }
                setError(err?.message || 'Failed to load events');
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            }
        }

        loadEvents();

        return () => controller.abort();
    }, [q, category, city, date, online, sort, page, limit, retryCount]);

    return {events, meta, isLoading, error, refetch}
}