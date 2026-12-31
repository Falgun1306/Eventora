import { useEffect, useState } from 'react'
import axios from 'axios'
import { getHomePageEvents } from '../api/event.api.js'

export function useEventFilterOptions() {
    const [categories, setCategories] = useState([])
    const [cities, setCities] = useState([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const controller = new AbortController()

        async function loadFilterOptions() {
            setIsLoading(true)

            try {
                const result = await getHomePageEvents(
                    { limit: 1 },
                    { signal: controller.signal },
                )

                setCategories(result?.categories ?? [])
                setCities(result?.cities ?? [])
            } catch (err) {
                if (axios.isCancel(err) || err?.code === 'ERR_CANCELED') {
                    return
                }
                setCategories([])
                setCities([])
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoading(false)
                }
            }
        }

        loadFilterOptions()

        return () => controller.abort()
    }, [])

    return { categories, cities, isLoading }
}
