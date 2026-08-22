import type { Metadata } from "next";

import { CustomersPage } from "@/components/vendor/pages";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";

export const metadata: Metadata = { title: "Customers" };

export default async function Page({
    searchParams,
}: PageProps<"/vendor/customers">) {
    const filters = await searchParams;

    return (
        <CustomersPage
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
