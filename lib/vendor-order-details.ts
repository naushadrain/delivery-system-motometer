import "server-only";

import prisma from "@/lib/dbconnect";
import type { DeliveryOrderStatus } from "@/lib/vendor-delivery-data";
import type { VendorOrder } from "@/lib/vendor-order-list";

export async function getVendorOrderList(vendorId: string): Promise<VendorOrder[]> {
    const rows = await prisma.$queryRaw<(Omit<VendorOrder, "created_at"> & { created_at: Date })[]>`
        select o.id, o.order_number, o.customer_name, o.customer_phone, o.total, o.payment_status,
               o.order_status, o.requires_delivery, o.created_at, count(i.id)::int as item_count
        from vendor_orders o left join vendor_order_items i on i.order_id = o.id and i.status
        where o.vendor_id = ${vendorId} and o.status
        group by o.id order by o.created_at desc, o.id desc
    `;
    return rows.map((row) => ({ ...row, created_at: row.created_at.toISOString() }));
}

export async function getVendorOrder(vendorId: string, reference: string) {
    const [order] = await prisma.$queryRaw<{
        id: string; number: string; date: Date; name: string; phone: string; email: string | null;
        pickup: string; destination: string | null; vehicle: string | null; notes: string | null;
        status: DeliveryOrderStatus; payment: "PAID" | "PENDING"; delivery: boolean;
        subtotal: number; discount: number; fee: number; total: number;
    }[]>`
        select id, order_number as number, created_at as date, customer_name as name, customer_phone as phone,
               customer_email as email, pickup_address as pickup, delivery_address as destination, vehicle_type as vehicle,
               notes, order_status as status, payment_status as payment, requires_delivery as delivery,
               subtotal, order_discount as discount, delivery_charge as fee, total
        from vendor_orders where vendor_id = ${vendorId} and status and (id = ${reference} or order_number = ${reference})
        order by (id = ${reference}) desc limit 1
    `;
    if (!order) return null;
    const items = await prisma.$queryRaw<{ id: string; name: string; sku: string; price: number; quantity: number; discount: number; total: number }[]>`
        select i.id, i.product_name as name, i.sku, i.unit_price as price, i.quantity, i.discount, i.line_total as total
        from vendor_order_items i join vendor_orders o on o.id = i.order_id
        where o.vendor_id = ${vendorId} and o.status and i.order_id = ${order.id} and i.status
        order by i.created_at, i.id
    `;
    return { ...order, items };
}

export async function getOrdersEligibleForDelivery(vendorId: string) {
    return prisma.$queryRaw<{ id: string; number: string; name: string; pickup: string }[]>`
        select id, order_number as number, customer_name as name, pickup_address as pickup from vendor_orders
        where vendor_id = ${vendorId} and status and not requires_delivery and payment_status = 'PENDING'
          and order_status in ('PENDING', 'PROCESSING', 'READY')
        order by created_at desc, id desc
    `;
}
