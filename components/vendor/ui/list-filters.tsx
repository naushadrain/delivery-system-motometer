import Link from "next/link";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DirectoryTableToolbar } from "@/components/ui/directory-table";
import { Input } from "@/components/ui/input";
import { ALL_STATUSES } from "@/lib/vendor-filters";
import { NativeSelect } from "./form-field";

/**
 * Search + status filter bar for the vendor list pages.
 *
 * It is a plain GET `<form>`: submitting puts `?q=` and `?status=` in the URL,
 * the page re-renders on the server with the filtered rows, and the whole thing
 * needs no client-side JavaScript or state.
 */
export function ListFilters({
    action,
    query,
    status,
    statuses,
    searchPlaceholder = "Search by name, ID or phone...",
    children,
}: {
    /** Route to submit back to, e.g. "/vendor/orders". */
    action: string;
    /** Current `?q=` value, echoed back into the input. */
    query: string;
    /** Current `?status=` value, echoed back into the dropdown. */
    status: string;
    /** Selectable statuses, without the "All" entry. */
    statuses: string[];
    searchPlaceholder?: string;
    children?: React.ReactNode;
}) {
    const isFiltered = query !== "" || status !== ALL_STATUSES;

    return (
        <form method="get" action={action}>
            <DirectoryTableToolbar
                controls={
                    <>
                        <NativeSelect
                            name="status"
                            aria-label="Filter by status"
                            defaultValue={status}
                            options={[ALL_STATUSES, ...statuses]}
                        />
                        <Button type="submit" variant="outline" size="sm">Filter</Button>
                        {isFiltered && (
                            <Button variant="ghost" size="sm" render={<Link href={action} />}>
                                <X aria-hidden="true" />
                                Clear filters
                            </Button>
                        )}
                    </>
                }
                search={
                    <>
                        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            name="q"
                            type="search"
                            defaultValue={query}
                            aria-label="Search"
                            className="pl-9"
                            placeholder={searchPlaceholder}
                        />
                    </>
                }
            >
                {children}
            </DirectoryTableToolbar>
        </form>
    );
}

/**
 * "Showing 4 of 10 orders" line under the filter bar, so a filtered list never
 * looks like the whole dataset.
 */
export function ResultCount({
    shown,
    total,
    noun,
}: {
    shown: number;
    total: number;
    noun: string;
}) {
    return (
        <p className="text-xs text-muted-foreground">
            {shown === total
                ? `${total} ${noun}`
                : `Showing ${shown} of ${total} ${noun}`}
        </p>
    );
}
