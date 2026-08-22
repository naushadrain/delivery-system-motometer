import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown while a vendor page renders on the server. It mirrors the common page
 * shape — title, metric row, table — so navigation doesn't flash an empty area.
 */
export default function Loading() {
    return (
        <div aria-busy aria-label="Loading page">
            <div className="mb-6 flex items-end justify-between gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-40" />
                    <Skeleton className="h-4 w-72 max-w-full" />
                </div>
                <Skeleton className="h-8 w-28" />
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Skeleton key={index} className="h-[76px] rounded-xl" />
                ))}
            </div>

            <Skeleton className="mt-6 h-9 w-full rounded-lg" />

            <div className="mt-4 space-y-px overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <Skeleton className="h-10 rounded-none" />

                {Array.from({ length: 8 }).map((_, index) => (
                    <Skeleton key={index} className="h-12 rounded-none opacity-60" />
                ))}
            </div>
        </div>
    );
}
