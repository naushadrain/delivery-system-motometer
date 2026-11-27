import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderDetailsPage } from "@/components/vendor/pages/order-details-page";
import { getVendorOrder } from "@/lib/vendor-order-details";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Order Details" };

export default async function Page({ params }: PageProps<"/vendor/orders/[id]">) {
    const { id } = await params;
    const order = await getVendorOrder(await requireVendorId(), id);
    if (!order) notFound();
    return <OrderDetailsPage order={order} />;
}
