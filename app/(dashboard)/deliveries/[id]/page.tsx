import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, Navigation, ShoppingCart, Truck, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    StatusBadge,
    deliveryStatusStyles,
    orderStatusStyles,
    paymentStatusStyles,
    riderStatusStyles,
    vehicleStatusStyles,
} from "@/components/dashboard/status-badge";
import {
    DetailCard,
    DetailList,
    DetailPageHeader,
    DetailTimeline,
} from "@/components/dashboard/detail";
import {
    customerHref,
    getDeliveryById,
    getOrderByDelivery,
    getRiderByName,
    getVehicleByRider,
    vendorHref,
} from "@/lib/mock-data";

const deliverySteps = ["Pending", "Assigned", "On the Way", "Delivered"];

export async function generateMetadata({
    params,
}: PageProps<"/deliveries/[id]">): Promise<Metadata> {
    const { id } = await params;
    const delivery = getDeliveryById(id);

    return {
        title: delivery ? `${delivery.id} — Delivery` : "Delivery not found",
    };
}

export default async function DeliveryDetailPage({
    params,
}: PageProps<"/deliveries/[id]">) {
    const { id } = await params;
    const delivery = getDeliveryById(id);

    if (!delivery) notFound();

    const rider = getRiderByName(delivery.rider);
    const vehicle = getVehicleByRider(delivery.rider);
    const order = getOrderByDelivery(delivery);
    const currentStep = deliverySteps.indexOf(delivery.status);

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/deliveries"
                backLabel="Back to Deliveries"
                breadcrumb={[
                    { label: "Operations" },
                    { label: "Deliveries", href: "/deliveries" },
                    { label: delivery.id },
                ]}
                title={delivery.id}
                meta={`${delivery.pickup} → ${delivery.destination} · ${delivery.vehicle} · ETA ${delivery.eta}`}
                badge={
                    <StatusBadge
                        status={delivery.status}
                        styles={deliveryStatusStyles}
                    />
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            className="h-9 border-slate-200 dark:border-slate-700"
                        >
                            <User className="h-4 w-4" />
                            Reassign Rider
                        </Button>

                        <Button className="h-9 bg-brand-blue hover:bg-brand-blue-hover">
                            <Navigation className="h-4 w-4" />
                            Track Live
                        </Button>
                    </>
                }
            />

            <div className="grid gap-5 xl:grid-cols-3">
                <DetailCard
                    title="Route"
                    description="Pickup and drop-off for this dispatch."
                    icon={MapPin}
                    className="xl:col-span-2"
                >
                    <DetailList
                        columns={2}
                        items={[
                            { label: "Delivery ID", value: delivery.id },
                            { label: "ETA", value: delivery.eta },
                            { label: "Pickup", value: delivery.pickup },
                            { label: "Destination", value: delivery.destination },
                            {
                                label: "Vendor",
                                value: delivery.vendor,
                                href: vendorHref(delivery.vendor),
                            },
                            {
                                label: "Customer",
                                value: delivery.customer,
                                href: customerHref(delivery.customer),
                            },
                        ]}
                    />
                </DetailCard>

                <DetailCard
                    title="Delivery Progress"
                    description="Where this dispatch sits right now."
                    icon={Truck}
                >
                    <DetailTimeline
                        steps={deliverySteps}
                        current={currentStep === -1 ? 0 : currentStep}
                    />
                </DetailCard>
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
                <DetailCard
                    title="Rider & Vehicle"
                    description="Who is carrying this delivery."
                    icon={User}
                >
                    <DetailList
                        columns={2}
                        items={[
                            {
                                label: "Rider",
                                value: delivery.rider,
                                href: rider ? `/riders/${rider.id}` : undefined,
                            },
                            {
                                label: "Rider Phone",
                                value: rider?.phone ?? "—",
                            },
                            {
                                label: "Rider Status",
                                value: rider ? (
                                    <StatusBadge
                                        status={rider.status}
                                        styles={riderStatusStyles}
                                    />
                                ) : (
                                    "—"
                                ),
                            },
                            { label: "Vehicle Type", value: delivery.vehicle },
                            {
                                label: "Vehicle Number",
                                value: vehicle?.number ?? "Not assigned",
                                href: vehicle ? `/vehicles/${vehicle.id}` : undefined,
                            },
                            {
                                label: "Vehicle Status",
                                value: vehicle ? (
                                    <StatusBadge
                                        status={vehicle.status}
                                        styles={vehicleStatusStyles}
                                    />
                                ) : (
                                    "—"
                                ),
                            },
                        ]}
                    />
                </DetailCard>

                <DetailCard
                    title="Linked Order"
                    description="The order this delivery fulfils."
                    icon={ShoppingCart}
                >
                    {order ? (
                        <DetailList
                            columns={2}
                            items={[
                                {
                                    label: "Order ID",
                                    value: order.id,
                                    href: `/orders/${order.id}`,
                                },
                                { label: "Order Date", value: order.date },
                                { label: "Items", value: order.items },
                                { label: "Amount", value: order.amount },
                                {
                                    label: "Payment",
                                    value: (
                                        <StatusBadge
                                            status={order.payment}
                                            styles={paymentStatusStyles}
                                        />
                                    ),
                                },
                                {
                                    label: "Order Status",
                                    value: (
                                        <StatusBadge
                                            status={order.status}
                                            styles={orderStatusStyles}
                                        />
                                    ),
                                },
                            ]}
                        />
                    ) : (
                        <p className="py-6 text-center text-sm text-slate-400">
                            No order is linked to this delivery.
                        </p>
                    )}
                </DetailCard>
            </div>
        </div>
    );
}
