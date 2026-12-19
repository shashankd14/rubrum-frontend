import { useState, useCallback } from "react";
import { message } from "antd";
import { getUserToken } from "../../../../appRedux/sagas/common";

const baseUrl = process.env.REACT_APP_BASE_URL;

const useRetryAvailability = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchRetryFG = useCallback(async (inwardId, fgReferenceId) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${baseUrl}api/xternal/invadjustmentFG`, {
                method: "POST",
                headers: { Authorization: getUserToken(), "Content-Type": "application/json" },
                body: JSON.stringify({
                    "inwardId": inwardId,
                    "fgReferenceId": fgReferenceId,
                    "taskType": "RETRY"
                }),
            });
            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }
            const data = await res.json();
            message.success("Retry successful!", 2);
            return data;
        } catch (err) {
            setError(err);
            message.error(err.message || "Retry failed. Please try again.", 2);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { fetchRetryFG, loading, error };
};

export default useRetryAvailability;