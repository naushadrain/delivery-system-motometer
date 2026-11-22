import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
    Mail,
    ShoppingCart,
    Truck,
    User,
    Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import {
    StatusBadge,
    customerStatusStyles,
    deliveryStatusStyles,
    orderStatusStyles,
    paymentStatusStyles,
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
    getCustomerById,
    getDeliveriesByCustomer,
    getOrdersByCustomer,
    initialsOf,
    riderHref,
    vendorHref,
} from "@/lib/mock-data";

export async function generateMetadata({
    params,
}: PageProps<"/customers/[id]">): Promise<Metadata> {
    const { id } = await params;
    const customer = getCustomerById(id);

    return {
        title: customer ? `${customer.name} — Customer` : "Customer not found",
    };
}

export default async function CustomerDetailPage({
    params,
}: PageProps<"/customers/[id]">) {
    const { id } = await params;
    const customer = getCustomerById(id);

    if (!customer) notFound();

    const orders = getOrdersByCustomer(customer.name);
    const deliveries = getDeliveriesByCustomer(customer.name);
    const cancelled = orders.filter((o) => o.status === "Cancelled");

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/customers"
                backLabel="Back to Customers"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Customers", href: "/customers" },
                    { label: customer.name },
                ]}
                title={customer.name}
                meta={`${customer.id} · ${customer.location} · ${customer.phone}`}
                initials={initialsOf(customer.name)}
                badge={
                    <StatusBadge
                        status={customer.status}
                        styles={customerStatusStyles}
                    />
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            className="h-9 border-slate-200 dark:border-slate-700"
                        >
                            <Mail className="h-4 w-4" />
                            Contact
                        </Button>

                        <Button className="h-9 bg-brand-blue hover:bg-brand-blue-hover">
                            <ShoppingCart className="h-4 w-4" />
                            Create Order
                        </Button>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Orders"
                    value={String(customer.totalOrders)}
                    icon={ShoppingCart}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
                />
                <StatCard
                    title="Total Spent"
                    value={customer.totalSpent}
                    icon={Wallet}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Deliveries"
                    value={String(deliveries.length)}
                    icon={Truck}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
                <StatCard
                    title="Cancelled Orders"
                    value={String(cancelled.length)}
                    icon={ShoppingCart}
                    iconBg="bg-red-50 dark:bg-red-500/10"
                    iconColor="text-red-600 dark:text-red-400"
                />
            </div>

            <DetailCard
                title="Customer Profile"
                description="Contact details and account state."
                icon={User}
            >
                <DetailList
                    columns={3}
                    items={[
                        { label: "Customer ID", value: customer.id },
                        { label: "Full Name", value: customer.name },
                        { label: "Phone", value: customer.phone },
                        { label: "Location", value: customer.location },
                        { label: "Lifetime Value", value: customer.totalSpent },
                        {
                            label: "Status",
                            value: (
                                <StatusBadge
                                    status={customer.status}
                                    styles={customerStatusStyles}
                                />
                            ),
                        },
                    ]}
                />
            </DetailCard>

            <DetailCard
                title="Order History"
                description="Every order this customer has placed."
                icon={ShoppingCart}
            >
                <DetailTable
                    head={[
                        "Order ID",
                        "Vendor",
                        "Items",
                        "Amount",
                        "Payment",
                        "Status",
                        "Date",
                    ]}
                    isEmpty={orders.length === 0}
                    emptyLabel="This customer hasn't ordered yet."
                >
                    {orders.map((order) => (
                        <DetailRow key={order.id}>
                            <DetailCell>
                                <DetailLink href={`/orders/${order.id}`}>
                                    {order.id}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>
                                <DetailLink href={vendorHref(order.vendor)}>
                                    {order.vendor}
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
                description="Dispatches sent to this customer."
                icon={Truck}
            >
                <DetailTable
                    head={["Delivery ID", "Vendor", "Rider", "Destination", "Status", "ETA"]}
                    isEmpty={deliveries.length === 0}
                    emptyLabel="No deliveries for this customer yet."
                >
                    {deliveries.map((delivery) => (
                        <DetailRow key={delivery.id}>
                            <DetailCell>
                                <DetailLink href={`/deliveries/${delivery.id}`}>
                                    {delivery.id}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>
                                <DetailLink href={vendorHref(delivery.vendor)}>
                                    {delivery.vendor}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>
                                <DetailLink href={riderHref(delivery.rider)}>
                                    {delivery.rider}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>{delivery.destination}</DetailCell>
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
