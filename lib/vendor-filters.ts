// Helpers for the vendor list pages, which filter server-side from the URL
// query string (`?q=...&status=...`) instead of holding filter state in the
// browser. Keeping the logic here lets every page share one behaviour.

/** Label for "no status filter applied". Also the value in the URL. */
export const ALL_STATUSES = "All";

/**
 * `searchParams` values arrive as `string | string[] | undefined`.
 * Collapse that to a single trimmed string.
 */
export function readParam(
    value: string | string[] | undefined,
    fallback = ""
): string {
    const raw = Array.isArray(value) ? value[0] : value;
    return raw?.trim() || fallback;
}

/**
 * True when `query` is empty, or when any of `fields` contains it
 * (case-insensitive). Pass the fields a user would plausibly search by.
 */
export function matchesQuery(
    query: string,
    ...fields: (string | number | null | undefined)[]
): boolean {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;

    return fields.some((field) =>
        String(field ?? "")
            .toLowerCase()
            .includes(needle)
    );
}

/** True when no status is selected, or when `status` is the selected one. */
export function matchesStatus(selected: string, status: string): boolean {
    return selected === ALL_STATUSES || selected === status;
}

/** Distinct status values in a list, for populating the filter dropdown. */
export function statusOptions<T>(
    items: T[],
    getStatus: (item: T) => string
): string[] {
    return [...new Set(items.map(getStatus))].sort();
}
