import { useState, useCallback } from "react";
import { getUserToken } from "../../../../appRedux/sagas/common";

const baseUrl = process.env.REACT_APP_BASE_URL;

const useFetchBrandLengths = () => {
    const [loading, setLoading] = useState(false);
    const [statusList, setStatusList] = useState([]);
    const [error, setError] = useState(null);

    const fetchBrandLengths = useCallback(async (inwardId, brandId) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`${baseUrl}api/instruction/fetchmmidsbycoil`, {
                method: "POST",
                headers: { Authorization: getUserToken(), "Content-Type": "application/json" },
                body: JSON.stringify({
                    "inwardId": inwardId,
                    "brandId": brandId
                }),
            });
            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }
            const data = await res.json();
            setStatusList(data);
            return data;
        } catch (err) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { fetchBrandLengths, lengthsData: statusList, loading, error };
};

export default useFetchBrandLengths;
