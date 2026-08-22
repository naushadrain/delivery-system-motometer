import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
    Ban,
    CheckCircle2,
    Pencil,
    Phone,
    Truck,
    User,
} from "lucide-react";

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
    getRiderById,
    getVehicleByRider,
    vendorHref,
} from "@/lib/mock-data";

export async function generateMetadata({
    params,
}: PageProps<"/riders/[id]">): Promise<Metadata> {
    const { id } = await params;
    const rider = getRiderById(id);

    return { title: rider ? `${rider.name} — Rider` : "Rider not found" };
}

export default async function RiderDetailPage({
    params,
}: PageProps<"/riders/[id]">) {
    const { id } = await params;
    const rider = getRiderById(id);

    if (!rider) notFound();

    const deliveries = getDeliveriesByRider(rider.name);
    const completed = deliveries.filter((d) => d.status === "Delivered");
    const active = deliveries.filter((d) => d.status !== "Delivered");
    const vehicle = getVehicleByRider(rider.name);

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/riders"
                backLabel="Back to Riders"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Riders", href: "/riders" },
                    { label: rider.name },
                ]}
                title={rider.name}
                meta={`${rider.id} · ${rider.location} · ${rider.vehicle} · Last active ${rider.lastActive.toLowerCase()}`}
                initials={rider.initials}
                badge={
                    <StatusBadge status={rider.status} styles={riderStatusStyles} />
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            className="h-9 border-slate-200 dark:border-slate-700"
                        >
                            <Pencil className="h-4 w-4" />
                            Edit Rider
                        </Button>

                        <Button variant="destructive" className="h-9">
                            <Ban className="h-4 w-4" />
                            Deactivate
                        </Button>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Deliveries"
                    value={String(deliveries.length)}
                    icon={Truck}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-[#2A6CE7]"
                />
                <StatCard
                    title="Completed"
                    value={String(completed.length)}
                    icon={CheckCircle2}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="In Progress"
                    value={String(active.length)}
                    icon={Truck}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
                <StatCard
                    title="Assigned Vehicle"
                    value={vehicle ? vehicle.type : "None"}
                    description={vehicle?.number ?? "No vehicle assigned"}
                    icon={Truck}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-3">
                <DetailCard
                    title="Rider Profile"
                    description="Contact details and current dispatch state."
                    icon={User}
                    className="xl:col-span-2"
                >
                    <DetailList
                        columns={2}
                        items={[
                            { label: "Rider ID", value: rider.id },
                            { label: "Full Name", value: rider.name },
                            { label: "Phone", value: rider.phone },
                            { label: "Assigned Area", value: rider.location },
                            { label: "Vehicle Type", value: rider.vehicle },
                            { label: "Last Active", value: rider.lastActive },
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
                </DetailCard>

                <DetailCard
                    title="Assigned Vehicle"
                    description="The vehicle this rider currently drives."
                    icon={Truck}
                >
                    {vehicle ? (
                        <DetailList
                            columns={1}
                            items={[
                                {
                                    label: "Vehicle Number",
                                    value: vehicle.number,
                                    href: `/vehicles/${vehicle.id}`,
                                },
                                { label: "Type", value: vehicle.type },
                                {
                                    label: "Status",
                                    value: (
                                        <StatusBadge
                                            status={vehicle.status}
                                            styles={vehicleStatusStyles}
                                        />
                                    ),
                                },
                                { label: "Last Service", value: vehicle.lastService },
                            ]}
                        />
                    ) : (
                        <p className="py-6 text-center text-sm text-slate-400">
                            No vehicle assigned to this rider yet.
                        </p>
                    )}
                </DetailCard>
            </div>

            <DetailCard
                title="Delivery History"
                description="Every dispatch handled by this rider."
                icon={Phone}
            >
                <DetailTable
                    head={[
                        "Delivery ID",
                        "Vendor",
                        "Customer",
                        "Route",
                        "Status",
                        "ETA",
                    ]}
                    isEmpty={deliveries.length === 0}
                    emptyLabel="This rider has no deliveries yet."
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
