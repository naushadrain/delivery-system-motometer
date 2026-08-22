import type { Metadata } from "next";

import { OrdersPage } from "@/components/vendor/pages";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";

export const metadata: Metadata = { title: "Orders" };

export default async function Page({ searchParams }: PageProps<"/vendor/orders">) {
    const filters = await searchParams;

    return (
        <OrdersPage
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
