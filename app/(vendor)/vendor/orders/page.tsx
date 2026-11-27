import type { Metadata } from "next";

import { OrdersPage } from "@/components/vendor/pages/orders-page";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorOrderList } from "@/lib/vendor-order-details";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Orders" };

export default async function Page({ searchParams }: PageProps<"/vendor/orders">) {
    const filters = await searchParams;
    const orders = await getVendorOrderList(await requireVendorId());

    return (
        <OrdersPage
            initialOrders={orders}
            query={readParam(filters.q)}
            status={readParam(filters.status, ALL_STATUSES)}
        />
    );
}
