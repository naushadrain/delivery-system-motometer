import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pencil, Truck, User, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import {
    StatusBadge,
    deliveryStatusStyles,
    riderStatusStyles,
    vehicleStatusStyles,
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
    getDeliveriesByRider,
    getRiderByName,
    getVehicleById,
    vendorHref,
} from "@/lib/mock-data";

export async function generateMetadata({
    params,
}: PageProps<"/vehicles/[id]">): Promise<Metadata> {
    const { id } = await params;
    const vehicle = getVehicleById(id);

    return {
        title: vehicle ? `${vehicle.number} — Vehicle` : "Vehicle not found",
    };
}

export default async function VehicleDetailPage({
    params,
}: PageProps<"/vehicles/[id]">) {
    const { id } = await params;
    const vehicle = getVehicleById(id);

    if (!vehicle) notFound();

    const rider = vehicle.assignedRider
        ? getRiderByName(vehicle.assignedRider)
        : undefined;
    const deliveries = vehicle.assignedRider
        ? getDeliveriesByRider(vehicle.assignedRider)
        : [];
    const completed = deliveries.filter((d) => d.status === "Delivered");

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/vehicles"
                backLabel="Back to Vehicles"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Vehicles", href: "/vehicles" },
                    { label: vehicle.number },
                ]}
                title={vehicle.number}
                meta={`${vehicle.id} · ${vehicle.type} · ${vehicle.assignedRider ?? "Unassigned"}`}
                badge={
                    <StatusBadge
                        status={vehicle.status}
                        styles={vehicleStatusStyles}
                    />
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            className="h-9 border-slate-200 dark:border-slate-700"
                        >
                            <Pencil className="h-4 w-4" />
                            Edit Vehicle
                        </Button>

                        <Button className="h-9 bg-brand-blue hover:bg-brand-blue-hover">
                            <Wrench className="h-4 w-4" />
                            Log Service
                        </Button>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Vehicle Type"
                    value={vehicle.type}
                    icon={Truck}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
                />
                <StatCard
                    title="Assigned Rider"
                    value={vehicle.assignedRider ?? "Unassigned"}
                    icon={User}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
                <StatCard
                    title="Deliveries Done"
                    value={String(completed.length)}
                    icon={Truck}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Last Service"
                    value={vehicle.lastService}
                    icon={Wrench}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-3">
                <DetailCard
                    title="Vehicle Details"
                    description="Fleet record for this vehicle."
                    icon={Truck}
                    className="xl:col-span-2"
                >
                    <DetailList
                        columns={2}
                        items={[
                            { label: "Vehicle ID", value: vehicle.id },
                            { label: "Vehicle Number", value: vehicle.number },
                            { label: "Type", value: vehicle.type },
                            {
                                label: "Assigned Rider",
                                value: vehicle.assignedRider ?? "Unassigned",
                                href: rider ? `/riders/${rider.id}` : undefined,
                            },
                            { label: "Last Service", value: vehicle.lastService },
                            {
                                label: "Status",
                                value: (
                                    <StatusBadge
                                        status={vehicle.status}
                                        styles={vehicleStatusStyles}
                                    />
                                ),
                            },
                        ]}
                    />
                </DetailCard>

                <DetailCard
                    title="Rider"
                    description="Who is currently driving this vehicle."
                    icon={User}
                >
                    {rider ? (
                        <DetailList
                            columns={1}
                            items={[
                                {
                                    label: "Name",
                                    value: rider.name,
                                    href: `/riders/${rider.id}`,
                                },
                                { label: "Phone", value: rider.phone },
                                { label: "Area", value: rider.location },
                                {
                                    label: "Status",
                                    value: (
                                        <StatusBadge
                                            status={rider.status}
                                            styles={riderStatusStyles}
                                        />
                                    ),
                                },
                            ]}
                        />
                    ) : (
                        <p className="py-6 text-center text-sm text-slate-400">
                            This vehicle is not assigned to a rider.
                        </p>
                    )}
                </DetailCard>
            </div>

            <DetailCard
                title="Recent Deliveries"
                description="Dispatches completed on this vehicle by its assigned rider."
                icon={Truck}
            >
                <DetailTable
                    head={["Delivery ID", "Vendor", "Customer", "Route", "Status", "ETA"]}
                    isEmpty={deliveries.length === 0}
                    emptyLabel="No deliveries recorded for this vehicle."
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
                                <DetailLink href={customerHref(delivery.customer)}>
                                    {delivery.customer}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>
                                {delivery.pickup} → {delivery.destination}
                            </DetailCell>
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
