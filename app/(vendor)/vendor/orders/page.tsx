import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrdersPage } from "@/components/vendor/pages/orders-page";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import { ALL_STATUSES, readParam } from "@/lib/vendor-filters";
import { getVendorOrderList } from "@/lib/vendor-order-details";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Orders" };

async function OrdersContent({ searchParams }: Pick<PageProps<"/vendor/orders">, "searchParams">) {
    const [filters, vendorId] = await Promise.all([searchParams, requireVendorId()]);
    const orders = await getVendorOrderList(vendorId);
    return <OrdersPage orders={orders} query={readParam(filters.q)} status={readParam(filters.status, ALL_STATUSES)} />;
}

export default function Page({ searchParams }: PageProps<"/vendor/orders">) {
    return <>
        <PageTitle title="Orders" description="Manage customer orders and prepare them for delivery."
            action={<Button render={<Link href="/vendor/orders/create" />}><Plus />Create Order</Button>} />
        <Suspense fallback={<SectionLoading label="Loading orders table" />}><OrdersContent searchParams={searchParams} /></Suspense>
    </>;
}
