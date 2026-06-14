import { useState, useEffect, useCallback } from "react";
import API from "../api/axios";

export function useFetch(url, options = {}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await API.get(url);
            setData(response.data);
        } catch (err) {
            setError(err?.response?.data?.detail || "Something went wrong");
        } finally {
            setLoading(false);
        }
    }, [url]);

    useEffect(() => {
        if (url) fetchData();
    }, [fetchData]);

    return { data, loading, error, refetch: fetchData };
}
