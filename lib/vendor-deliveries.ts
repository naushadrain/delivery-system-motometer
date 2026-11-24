import "server-only";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { verifyAuthToken } from "@/lib/auth";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import prisma from "@/lib/dbconnect";
import { Prisma } from "@/lib/generated/prisma/client";
import type { VendorDelivery } from "@/lib/vendor-delivery-data";

export async function requireDeliveryVendorId() {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    const auth = token ? await verifyAuthToken(token).catch(() => null) : null;
    if (!auth?.sub) redirect("/login");
    if (auth.role !== "VENDOR") notFound();

    const vendor = await prisma.vendor.findUnique({
        where: { userId: auth.sub, status: "ACTIVE", user: { isActive: true } },
        select: { id: true },
    });
    if (!vendor) notFound();

    return vendor.id;
}

type StoredDelivery = Omit<VendorDelivery, "requestedAt"> & { requestedAt: Date };

export async function getVendorDeliveries(vendorId: string, orderNumber?: string) {
    const orderFilter = orderNumber === undefined ? Prisma.empty : Prisma.sql`and order_number = ${orderNumber}`;
    const rows = await prisma.$queryRaw<StoredDelivery[]>`
        select order_number as "orderNumber", customer_name as customer,
               customer_phone as "customerPhone", pickup_address as pickup,
               delivery_address as destination, vehicle_type as vehicle,
               order_status as status, delivery_charge as fee, created_at as "requestedAt"
        from vendor_orders
        where vendor_id = ${vendorId} and status and requires_delivery ${orderFilter}
        order by created_at desc, order_number desc
    `;
    return rows.map((row): VendorDelivery => ({ ...row, requestedAt: row.requestedAt.toISOString() }));
}
