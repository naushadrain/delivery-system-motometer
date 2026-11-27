import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CreateOrderForm } from "@/components/vendor/orders/create-order-form";
import prisma from "@/lib/dbconnect";
import type { OrderCustomer, OrderLocation } from "@/lib/vendor-order-options";
import { getVendorPortalSession } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Create Order" };

export default async function Page() {
    const auth = await getVendorPortalSession();
    if (auth?.role !== "VENDOR") redirect("/login");

    const vendor = await prisma.vendor.findUnique({
        where: { userId: auth.sub, status: "ACTIVE" },
        select: { id: true, defaultVehicle: true, defaultPickupAddress: true, deliveryInstructions: true, storeAddress: true },
    });
    if (!vendor) redirect("/login");

    const [customerRows, products] = await Promise.all([
        prisma.$queryRaw<(Omit<OrderCustomer, "location"> & Omit<OrderLocation, "address"> & { address: string | null })[]>`
            with orders as (
                select * from vendor_orders where vendor_id = ${vendor.id} and status
            ), contacts as (
                select distinct on (customer_phone) customer_phone, customer_name, customer_email
                from orders order by customer_phone, created_at desc, id desc
            ), addresses as (
                select distinct on (customer_phone) customer_phone, delivery_address, delivery_latitude, delivery_longitude
                from orders
                where requires_delivery and nullif(btrim(delivery_address), '') is not null
                order by customer_phone, created_at desc, id desc
            )
            select c.customer_phone as phone, c.customer_name as name, c.customer_email as email,
                   a.delivery_address as address, a.delivery_latitude::float8 as latitude, a.delivery_longitude::float8 as longitude
            from contacts c left join addresses a using (customer_phone)
            order by lower(c.customer_name), c.customer_phone
        `,
        prisma.product.findMany({
            where: { vendorId: vendor.id, productType: "SHOP_PRODUCT" },
            select: { id: true, name: true, sku: true, category: true, price: true, stock: true, status: true },
            orderBy: { name: "asc" },
        }),
    ]);

    return (
        <CreateOrderForm
            defaultVehicle={vendor.defaultVehicle === "VAN" ? "Van" : "Bike"}
            pickupAddress={vendor.defaultPickupAddress ?? vendor.storeAddress}
            deliveryInstructions={vendor.deliveryInstructions ?? ""}
            mapSearchEnabled={Boolean(process.env.GALLIMAPS_ACCESS_TOKEN?.trim())}
            customers={customerRows.map(({ name, phone, email, address, latitude, longitude }) => ({
                name, phone, email, location: address ? { address, latitude, longitude } : null,
            }))}
            products={products.map(({ status, ...product }) => ({
                ...product, stock: status === "OUT_OF_STOCK" ? 0 : product.stock,
            }))}
        />
    );
}
