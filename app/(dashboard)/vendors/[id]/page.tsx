import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Ban, Package, Pencil, ShoppingCart, Store, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import {
    StatusBadge,
    deliveryStatusStyles,
    orderStatusStyles,
    paymentStatusStyles,
    productStatusStyles,
    vendorStatusStyles,
} from "@/components/dashboard/status-badge";
import {
    DetailCard,
    DetailCell,
    DetailLink,
    DetailList,
    DetailPageHeader,
    DetailRow,
    DetailTable,
} from "@/components/dashboard/detail";
import {
    customerHref,
    getDeliveriesByVendor,
    getOrdersByVendor,
    getProductsByVendor,
    getVendorById,
    initialsOf,
    riderHref,
} from "@/lib/mock-data";

export async function generateMetadata({
    params,
}: PageProps<"/vendors/[id]">): Promise<Metadata> {
    const { id } = await params;
    const vendor = getVendorById(id);

    return { title: vendor ? `${vendor.name} — Vendor` : "Vendor not found" };
}

export default async function VendorDetailPage({
    params,
}: PageProps<"/vendors/[id]">) {
    const { id } = await params;
    const vendor = getVendorById(id);

    if (!vendor) notFound();

    const products = getProductsByVendor(vendor.name);
    const orders = getOrdersByVendor(vendor.name);
    const deliveries = getDeliveriesByVendor(vendor.name);
    const activeDeliveries = deliveries.filter((d) => d.status !== "Delivered");

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/vendors"
                backLabel="Back to Vendors"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Vendors", href: "/vendors" },
                    { label: vendor.name },
                ]}
                title={vendor.name}
                meta={`${vendor.id} · ${vendor.location} · Owned by ${vendor.owner}`}
                initials={initialsOf(vendor.name)}
                badge={
                    <StatusBadge status={vendor.status} styles={vendorStatusStyles} />
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            className="h-9 border-slate-200 dark:border-slate-700"
                        >
                            <Pencil className="h-4 w-4" />
                            Edit Vendor
                        </Button>

                        <Button variant="destructive" className="h-9">
                            <Ban className="h-4 w-4" />
                            {vendor.status === "Suspended" ? "Reinstate" : "Suspend"}
                        </Button>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Orders Today"
                    value={String(vendor.ordersToday)}
                    icon={ShoppingCart}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-[#2A6CE7]"
                />
                <StatCard
                    title="Products Listed"
                    value={String(products.length)}
                    icon={Package}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
                <StatCard
                    title="Total Orders"
                    value={String(orders.length)}
                    icon={ShoppingCart}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Active Deliveries"
                    value={String(activeDeliveries.length)}
                    icon={Truck}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
            </div>

            <DetailCard
                title="Store Information"
                description="Registration details captured when this vendor was onboarded."
                icon={Store}
            >
                <DetailList
                    columns={3}
                    items={[
                        { label: "Vendor ID", value: vendor.id },
                        { label: "Owner", value: vendor.owner },
                        { label: "Phone", value: vendor.phone },
                        { label: "Location", value: vendor.location },
                        { label: "Orders Today", value: vendor.ordersToday },
                        {
                            label: "Account Status",
                            value: (
                                <StatusBadge
                                    status={vendor.status}
                                    styles={vendorStatusStyles}
                                />
                            ),
                        },
                    ]}
                />
            </DetailCard>

            <DetailCard
                title="Products"
                description="Everything this vendor currently lists on the storefront."
                icon={Package}
            >
                <DetailTable
                    head={["Product", "Category", "Price", "Stock", "Status"]}
                    isEmpty={products.length === 0}
                    emptyLabel="This vendor has no products yet."
                >
                    {products.map((product) => (
                        <DetailRow key={product.id}>
                            <DetailCell>
                                <DetailLink href={`/products/${product.id}`}>
                                    {product.name}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>{product.category}</DetailCell>
                            <DetailCell strong>{product.price}</DetailCell>
                            <DetailCell>{product.stock}</DetailCell>
                            <DetailCell>
                                <StatusBadge
                                    status={product.status}
                                    styles={productStatusStyles}
                                />
                            </DetailCell>
                        </DetailRow>
                    ))}
                </DetailTable>
            </DetailCard>

            <DetailCard
                title="Orders"
                description="Orders placed with this vendor, newest first."
                icon={ShoppingCart}
            >
                <DetailTable
                    head={[
                        "Order ID",
                        "Customer",
                        "Items",
                        "Amount",
                        "Payment",
                        "Status",
                        "Date",
                    ]}
                    isEmpty={orders.length === 0}
                    emptyLabel="No orders for this vendor yet."
                >
                    {orders.map((order) => (
                        <DetailRow key={order.id}>
                            <DetailCell>
                                <DetailLink href={`/orders/${order.id}`}>
                                    {order.id}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>
                                <DetailLink href={customerHref(order.customer)}>
                                    {order.customer}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>{order.items}</DetailCell>
                            <DetailCell strong>{order.amount}</DetailCell>
                            <DetailCell>
                                <StatusBadge
                                    status={order.payment}
                                    styles={paymentStatusStyles}
                                />
                            </DetailCell>
                            <DetailCell>
                                <StatusBadge
                                    status={order.status}
                                    styles={orderStatusStyles}
                                />
                            </DetailCell>
                            <DetailCell muted>{order.date}</DetailCell>
                        </DetailRow>
                    ))}
                </DetailTable>
            </DetailCard>

            <DetailCard
                title="Deliveries"
                description="Dispatch records tied to this vendor's orders."
                icon={Truck}
            >
                <DetailTable
                    head={["Delivery ID", "Rider", "Route", "Vehicle", "Status", "ETA"]}
                    isEmpty={deliveries.length === 0}
                    emptyLabel="No deliveries for this vendor yet."
                >
                    {deliveries.map((delivery) => (
                        <DetailRow key={delivery.id}>
                            <DetailCell>
                                <DetailLink href={`/deliveries/${delivery.id}`}>
                                    {delivery.id}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>
                                <DetailLink href={riderHref(delivery.rider)}>
                                    {delivery.rider}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>
                                {delivery.pickup} → {delivery.destination}
                            </DetailCell>
                            <DetailCell>{delivery.vehicle}</DetailCell>
                            <DetailCell>
                                <StatusBadge
                                    status={delivery.status}
                                    styles={deliveryStatusStyles}
                                />
                            </DetailCell>
                            <DetailCell muted>{delivery.eta}</DetailCell>
                        </DetailRow>
                    ))}
                </DetailTable>
            </DetailCard>
        </div>
    );
}
