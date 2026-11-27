import { Truck } from "lucide-react";

import { MetricGrid, PageTitle } from "@/components/vendor/ui";
import { VendorDirectoryTable } from "@/components/vendor/vendor-directory-table";
import { fleetStatus, type getVendorVehicles } from "@/lib/vendor-fleet";
import { deliveryVehicleLabel } from "@/lib/vendor-delivery-data";

export default function VehiclesPage({ vehicles, query, status }: {
    vehicles: Awaited<ReturnType<typeof getVendorVehicles>>;
    query: string;
    status: string;
}) {
    const metrics = [
        { label: "Total Vehicles", value: vehicles.length, icon: Truck },
        ...["available", "on_delivery", "maintenance"].map((state) => ({
            label: fleetStatus(state),
            value: vehicles.filter((vehicle) => vehicle.state === state).length,
            icon: Truck,
        })),
    ];

    return (
        <>
            <PageTitle title="Vehicles" description="Vehicles linked to your store and their current availability." />
            <MetricGrid items={metrics} className="mb-6" />
            <VendorDirectoryTable key={JSON.stringify([query, status])} title="Vendor vehicles"
                initialQuery={query} initialStatus={status} emptyMessage="No vehicles have been assigned to your store."
                columns={[{ title: "Vehicle Number" }, { title: "Type" }, { title: "Rider" },
                    { title: "Capacity", format: "kg" }, { title: "Status", format: "status" }, { title: "Last Service" }]}
                rows={vehicles.map(({ id, number, type, rider, capacity, state, lastService }) => ({
                    id, values: [number, deliveryVehicleLabel(type), rider ?? "Unassigned", capacity ?? "—", fleetStatus(state), lastService ?? "—"],
                }))} />
        </>
    );
}
