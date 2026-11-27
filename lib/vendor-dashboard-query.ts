import { queryOptions } from "@tanstack/react-query";
import type { VendorDashboardData } from "@/lib/vendor-dashboard";

export class VendorDashboardError extends Error {
    constructor(public readonly status: number) {
        super("Unable to load the dashboard.");
    }

    get sessionChanged() {
        return this.status === 401 || this.status === 403 || this.status === 409;
    }
}

export function vendorDashboardQuery(vendorId: string) {
    return queryOptions({
        queryKey: ["vendor-dashboard", vendorId] as const,
        queryFn: async ({ signal }): Promise<VendorDashboardData> => {
            const params = new URLSearchParams({ vendorId });
            const response = await fetch(`/api/vendor/dashboard?${params}`, { signal, cache: "no-store" });
            if (!response.ok) throw new VendorDashboardError(response.status);
            return response.json();
        },
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchInterval: ({ state }) =>
            state.error instanceof VendorDashboardError && state.error.sessionChanged ? false : 30_000,
        retry: (failureCount, error) => failureCount < 1 &&
            !(error instanceof VendorDashboardError && error.status >= 400 && error.status < 500),
    });
}
