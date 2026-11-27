import { Bike } from "lucide-react";

import { MetricGrid, PageTitle } from "@/components/vendor/ui";
import { VendorDirectoryTable } from "@/components/vendor/vendor-directory-table";
import { fleetStatus, type getVendorRiders } from "@/lib/vendor-fleet";

export function RidersPage({ riders, query, status }: {
    riders: Awaited<ReturnType<typeof getVendorRiders>>;
    query: string;
    status: string;
}) {
    const metrics = ["available", "on_delivery", "offline"].map((availability) => ({
        label: fleetStatus(availability),
        value: riders.filter((rider) => rider.availability === availability).length,
        icon: Bike,
    }));

    return (
        <>
            <PageTitle title="Riders" description="Riders linked to your store and deliveries they completed for you." />
            <MetricGrid items={metrics} columns="grid-cols-3" className="mb-6" />
            <VendorDirectoryTable key={JSON.stringify([query, status])} title="Vendor riders"
                initialQuery={query} initialStatus={status} emptyMessage="No riders have been assigned to your store."
                columns={[{ title: "Rider" }, { title: "Phone" }, { title: "Vehicles" }, { title: "Area" },
                    { title: "Status", format: "status" }, { title: "Completed Deliveries" }]}
                rows={riders.map(({ id, name, phone, registrations, area, availability, deliveries }) => ({
                    id, values: [name, phone ?? "—", registrations ?? "Unassigned", area ?? "—", fleetStatus(availability), deliveries],
                }))} />
        </>
    );
}
