import "server-only";

import prisma from "@/lib/dbconnect";
import { Prisma } from "@/lib/generated/prisma/client";
import type { VendorDelivery } from "@/lib/vendor-delivery-data";

export { requireVendorId as requireDeliveryVendorId } from "@/lib/vendor-portal-session";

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
