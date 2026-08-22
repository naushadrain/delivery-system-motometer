import type { Metadata } from "next";

import { RidersPage } from "@/components/vendor/pages";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";

export const metadata: Metadata = { title: "Riders" };

export default async function Page({ searchParams }: PageProps<"/vendor/riders">) {
    const filters = await searchParams;

    return (
        <RidersPage
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
