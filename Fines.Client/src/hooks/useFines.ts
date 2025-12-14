import { useEffect, useState } from "react";
import { Fine } from "../types/fine";
import { FineType } from "../enum/fineType";

type FinesFilters = {
    fineType?: FineType;
    startDate?: Date | null;
    endDate?: Date | null;
    driverName?: string;
    vehicleRegNo?: string;
};

const API_URL = "http://localhost:5200/api";

function toIsoDate(d: Date) {
    // API expects DateTime; date-only string is fine
    return d.toISOString().slice(0, 10);
}

export function useFines(filters: FinesFilters) {
    const [fines, setFines] = useState<Fine[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchFines = async () => {
            setLoading(true);
            setError(null);

            try {
                const params = new URLSearchParams();

                if (filters.fineType !== undefined) params.set("fineType", filters.fineType.toString());

                if (filters.startDate) params.set("startDate", toIsoDate(filters.startDate));
                if (filters.endDate) params.set("endDate", toIsoDate(filters.endDate));

                if (filters.driverName?.trim()) params.set("driverName", filters.driverName.trim());
                if (filters.vehicleRegNo?.trim()) params.set("vehicleRegNo", filters.vehicleRegNo.trim());

                const url = `${API_URL}/fines${params.toString() ? `?${params.toString()}` : ""}`;
                const response = await fetch(url);

                if (!response.ok) throw new Error(response.statusText);

                const raw = await response.json();
                const mapped = raw.map((fine: any) => ({
                    ...fine,
                    fineDate: new Date(fine.fineDate),
                }));

                setFines(mapped);
            } catch (err) {
                console.error(err);
                setError("Failed to fetch fines");
            } finally {
                setLoading(false);
            }
        };

        fetchFines();
    }, [
        filters.fineType,
        filters.startDate?.getTime(),
        filters.endDate?.getTime(),
        filters.driverName,
        filters.vehicleRegNo,
    ]);

    return { fines, loading, error };
}
