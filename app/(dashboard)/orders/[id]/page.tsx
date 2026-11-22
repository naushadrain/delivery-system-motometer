import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CreditCard, Printer, ShoppingCart, Truck, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    StatusBadge,
    deliveryStatusStyles,
    orderStatusStyles,
    paymentStatusStyles,
} from "@/components/dashboard/status-badge";
import {
    DetailCard,
    DetailList,
    DetailPageHeader,
    DetailTimeline,
} from "@/components/dashboard/detail";
import {
    customerHref,
    getDeliveryByOrder,
    getOrderById,
    riderHref,
    vendorHref,
} from "@/lib/mock-data";

const orderSteps = [
    "Pending",
    "Processing",
    "Ready",
    "Out for Delivery",
    "Delivered",
];

export async function generateMetadata({
    params,
}: PageProps<"/orders/[id]">): Promise<Metadata> {
    const { id } = await params;
    const order = getOrderById(id);

    return { title: order ? `${order.id} — Order` : "Order not found" };
}

export default async function OrderDetailPage({
    params,
}: PageProps<"/orders/[id]">) {
    const { id } = await params;
    const order = getOrderById(id);

    if (!order) notFound();

    const delivery = getDeliveryByOrder(order);
    const isCancelled = order.status === "Cancelled";
    const currentStep = orderSteps.indexOf(order.status);

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/orders"
                backLabel="Back to Orders"
                breadcrumb={[
                    { label: "Operations" },
                    { label: "Orders", href: "/orders" },
                    { label: order.id },
                ]}
                title={order.id}
                meta={`${order.date} · ${order.items} · ${order.amount}`}
                badge={
                    <div className="flex flex-wrap gap-2">
                        <StatusBadge status={order.status} styles={orderStatusStyles} />
                        <StatusBadge
                            status={order.payment}
                            styles={paymentStatusStyles}
                        />
                    </div>
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            className="h-9 border-slate-200 dark:border-slate-700"
                        >
                            <Printer className="h-4 w-4" />
                            Print Invoice
                        </Button>

                        <Button className="h-9 bg-brand-blue hover:bg-brand-blue-hover">
                            <Truck className="h-4 w-4" />
                            Assign Delivery
                        </Button>
                    </>
                }
            />

            <div className="grid gap-5 xl:grid-cols-3">
                <DetailCard
                    title="Order Summary"
                    description="What was ordered, and from whom."
                    icon={ShoppingCart}
                    className="xl:col-span-2"
                >
                    <DetailList
                        columns={2}
                        items={[
                            { label: "Order ID", value: order.id },
                            { label: "Order Date", value: order.date },
                            {
                                label: "Vendor",
                                value: order.vendor,
                                href: vendorHref(order.vendor),
                            },
                            {
                                label: "Customer",
                                value: order.customer,
                                href: customerHref(order.customer),
                            },
                            { label: "Items", value: order.items },
                            { label: "Order Total", value: order.amount },
                        ]}
                    />
                </DetailCard>

                <DetailCard
                    title="Order Progress"
                    description={
                        isCancelled
                            ? "This order was cancelled."
                            : "Where this order sits in the fulfilment flow."
                    }
                    icon={Truck}
                >
                    <DetailTimeline
                        steps={orderSteps}
                        current={currentStep === -1 ? 0 : currentStep}
                        cancelled={isCancelled}
                    />
                </DetailCard>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
                <DetailCard
                    title="Payment"
                    description="How this order is being paid for."
                    icon={CreditCard}
                >
                    <DetailList
                        columns={2}
                        items={[
                            {
                                label: "Payment Method",
                                value:
                                    order.payment === "COD"
                                        ? "Cash on Delivery"
                                        : "Prepaid / Online",
                            },
                            {
                                label: "Payment Status",
                                value: (
                                    <StatusBadge
                                        status={order.payment}
                                        styles={paymentStatusStyles}
                                    />
                                ),
                            },
                            { label: "Amount", value: order.amount },
                            {
                                label: "Collected By",
                                value:
                                    order.payment === "COD"
                                        ? (delivery?.rider ?? "Rider on delivery")
                                        : "Platform",
                                href:
                                    order.payment === "COD" && delivery
                                        ? riderHref(delivery.rider)
                                        : undefined,
                            },
                        ]}
                    />
                </DetailCard>

                <DetailCard
                    title="Delivery"
                    description="The dispatch record linked to this order."
                    icon={User}
                >
                    {delivery ? (
                        <DetailList
                            columns={2}
                            items={[
                                {
                                    label: "Delivery ID",
                                    value: delivery.id,
                                    href: `/deliveries/${delivery.id}`,
                                },
                                {
                                    label: "Rider",
                                    value: delivery.rider,
                                    href: riderHref(delivery.rider),
                                },
                                { label: "Pickup", value: delivery.pickup },
                                { label: "Destination", value: delivery.destination },
                                { label: "Vehicle", value: delivery.vehicle },
                                {
                                    label: "Status",
                                    value: (
                                        <StatusBadge
                                            status={delivery.status}
                                            styles={deliveryStatusStyles}
                                        />
                                    ),
                                },
                            ]}
                        />
                    ) : (
                        <p className="py-6 text-center text-sm text-slate-400">
                            No delivery has been assigned to this order yet.
                        </p>
                    )}
                </DetailCard>
            </div>
        </div>
    );
}
