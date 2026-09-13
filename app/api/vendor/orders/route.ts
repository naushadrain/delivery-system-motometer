import { randomUUID } from "node:crypto";

import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { createVendorOrderSchema } from "@/lib/validations/order";

export const runtime = "nodejs";

type StoredOrder = {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    item_count: number;
    total: number;
    payment_status: string;
    order_status: string;
    requires_delivery: boolean;
    created_at: Date;
};

export async function GET(request: Request) {
    let userId: string;
    try {
        userId = (await requireRole(request, ["VENDOR"])).sub;
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        throw error;
    }
    const vendor = await prisma.vendor.findUnique({ where: { userId }, select: { id: true, status: true } });
    if (!vendor || vendor.status !== "ACTIVE") return Response.json({ message: "Your vendor account is not active." }, { status: 403 });
    const orders = await prisma.$queryRaw<StoredOrder[]>`
        select o.id, o.order_number, o.customer_name, o.customer_phone, o.total, o.payment_status,
               o.order_status, o.requires_delivery, o.created_at, count(i.id)::int as item_count
        from vendor_orders o left join vendor_order_items i on i.order_id = o.id and i.status
        where o.vendor_id = ${vendor.id} and o.status
        group by o.id order by o.created_at desc`;
    return Response.json({ orders });
}

export async function POST(request: Request) {
    let userId: string;
    try {
        userId = (await requireRole(request, ["VENDOR"])).sub;
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        throw error;
    }

    const parsed = createVendorOrderSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
        return Response.json({ message: "Validation failed.", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const vendor = await prisma.vendor.findUnique({ where: { userId }, select: { id: true, status: true } });
    if (!vendor || vendor.status !== "ACTIVE") {
        return Response.json({ message: "Your vendor account is not active." }, { status: 403 });
    }

    const data = parsed.data;
    const subtotal = data.items.reduce((total, item) => total + item.price * item.quantity - item.discount, 0);
    const orderDiscount = Math.min(subtotal, Math.round(data.orderDiscount));
    const deliveryCharge = data.requiresDelivery ? data.vehicleType === "VAN" ? 350 : 120 : 0;
    const total = Math.max(0, subtotal - orderDiscount + deliveryCharge);
    const id = randomUUID();
    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;

    await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`
            insert into vendor_orders (
                id, order_number, vendor_id, customer_name, customer_phone, customer_email,
                payment_method, payment_status, requires_delivery, vehicle_type,
                subtotal, order_discount, delivery_charge, total,
                pickup_address, pickup_latitude, pickup_longitude,
                delivery_address, delivery_latitude, delivery_longitude, notes
            ) values (
                ${id}, ${orderNumber}, ${vendor.id}, ${data.customer.name}, ${data.customer.phone}, ${data.customer.email || null},
                ${data.paymentMethod}, ${data.paymentStatus}, ${data.requiresDelivery}, ${data.vehicleType},
                ${subtotal}, ${orderDiscount}, ${deliveryCharge}, ${total},
                ${data.pickup.address}, ${data.pickup.latitude}, ${data.pickup.longitude},
                ${data.delivery?.address ?? null}, ${data.delivery?.latitude ?? null}, ${data.delivery?.longitude ?? null}, ${data.notes}
            )`;
        for (const item of data.items) {
            await tx.$executeRaw`
                insert into vendor_order_items (id, order_id, product_reference, product_name, sku, unit_price, quantity, discount, line_total)
                values (${randomUUID()}, ${id}, ${item.productId}, ${item.name}, ${item.sku}, ${Math.round(item.price)}, ${item.quantity}, ${Math.round(item.discount)}, ${Math.round(item.price * item.quantity - item.discount)})`;
        }
        await tx.$executeRaw`
            insert into vendor_notifications (id, vendor_id, category, title, description)
            values (
                ${randomUUID()}, ${vendor.id}, 'ORDERS', 'New order created',
                ${`Order ${orderNumber} for Rs. ${total.toLocaleString("en-IN")} was created.`}
            )`;
    });

    return Response.json({ order: { id, orderNumber, total } }, { status: 201 });
}
