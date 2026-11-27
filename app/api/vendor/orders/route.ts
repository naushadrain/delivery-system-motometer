import { randomUUID } from "node:crypto";

import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { createVendorOrderSchema } from "@/lib/validations/order";
import { lockActiveVendor } from "@/lib/vendor-settings";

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
    let auth;
    try {
        auth = await requireRole(request, ["VENDOR"]);
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        throw error;
    }

    const parsed = createVendorOrderSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
        return Response.json({ message: "Validation failed.", errors: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const data = parsed.data;
    const id = randomUUID();
    const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;

    try {
        const total = await prisma.$transaction(async (tx) => {
            const vendorId = await lockActiveVendor(tx, auth.sub, auth.sessionVersion);
            const products = await tx.product.findMany({
                where: { vendorId, productType: "SHOP_PRODUCT", id: { in: data.items.map((item) => item.productId) } },
                select: { id: true, name: true, sku: true, price: true, stock: true, status: true },
            });
            const catalog = new Map(products.map((product) => [product.id, product]));
            const items = data.items.map((item) => {
                const product = catalog.get(item.productId);
                if (!product || product.status === "OUT_OF_STOCK" || item.quantity > product.stock) {
                    throw new AuthError(product ? `Only ${product.status === "OUT_OF_STOCK" ? 0 : product.stock} available for ${product.name}.` : "A product is no longer available in your catalog.", 409);
                }
                const amount = product.price * item.quantity;
                if (item.discount > amount) throw new AuthError(`The discount for ${product.name} exceeds its line subtotal.`, 400);
                return { ...item, ...product, lineTotal: amount - item.discount };
            });
            const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
            const orderDiscount = Math.min(subtotal, Math.round(data.orderDiscount));
            const deliveryCharge = data.requiresDelivery ? data.vehicleType === "VAN" ? 350 : 120 : 0;
            const total = subtotal - orderDiscount + deliveryCharge;
            if (subtotal > 2_147_483_647 || total > 2_147_483_647 || items.some(({ discount, quantity }) => discount > 2_147_483_647 || quantity > 2_147_483_647)) {
                throw new AuthError("The order amount or quantity exceeds the supported limit.", 400);
            }
            await tx.$executeRaw`
                insert into vendor_orders (
                    id, order_number, vendor_id, customer_name, customer_phone, customer_email,
                    payment_method, payment_status, requires_delivery, vehicle_type,
                    subtotal, order_discount, delivery_charge, total,
                    pickup_address, pickup_latitude, pickup_longitude,
                    delivery_address, delivery_latitude, delivery_longitude, notes
                ) values (
                    ${id}, ${orderNumber}, ${vendorId}, ${data.customer.name}, ${data.customer.phone}, ${data.customer.email || null},
                    ${data.paymentMethod}, ${data.paymentStatus}, ${data.requiresDelivery}, ${data.vehicleType},
                    ${subtotal}, ${orderDiscount}, ${deliveryCharge}, ${total},
                    ${data.pickup.address}, ${data.pickup.latitude}, ${data.pickup.longitude},
                    ${data.delivery?.address ?? null}, ${data.delivery?.latitude ?? null}, ${data.delivery?.longitude ?? null}, ${data.notes}
                )`;
            for (const item of items) {
                await tx.$executeRaw`
                    insert into vendor_order_items (id, order_id, product_reference, product_name, sku, unit_price, quantity, discount, line_total)
                    values (${randomUUID()}, ${id}, ${item.id}, ${item.name}, ${item.sku ?? ""}, ${item.price}, ${item.quantity}, ${item.discount}, ${item.lineTotal})`;
            }
            await tx.$executeRaw`
                insert into vendor_notifications (id, vendor_id, category, title, description)
                values (
                    ${randomUUID()}, ${vendorId}, 'ORDERS', 'New order created',
                    ${`Order ${orderNumber} for Rs. ${total.toLocaleString("en-IN")} was created.`}
                )`;
            return total;
        });
        return Response.json({ order: { id, orderNumber, total } }, { status: 201 });
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        throw error;
    }
}
