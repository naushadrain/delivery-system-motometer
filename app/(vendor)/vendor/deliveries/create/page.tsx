import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeliveryCreatePage } from "@/components/vendor/pages/delivery-create-page";
import prisma from "@/lib/dbconnect";
import { readParam } from "@/lib/vendor-filters";
import { getOrdersEligibleForDelivery } from "@/lib/vendor-order-details";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Request Delivery" };

export default async function Page({ searchParams }: PageProps<"/vendor/deliveries/create">) {
    const vendorId = await requireVendorId();
    const [orders, vendor] = await Promise.all([
        getOrdersEligibleForDelivery(vendorId),
        prisma.vendor.findUnique({ where: { id: vendorId }, select: { defaultVehicle: true, deliveryInstructions: true } }),
    ]);
    if (!vendor) notFound();
    const selected = readParam((await searchParams).order);
    return <DeliveryCreatePage orders={orders} initialOrder={orders.some(({ id }) => id === selected) ? selected : ""}
        defaultVehicle={vendor.defaultVehicle} instructions={vendor.deliveryInstructions ?? ""} />;
}
