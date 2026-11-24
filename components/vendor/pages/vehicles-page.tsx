import { Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { vendorVehicles } from "@/lib/vendor-data";
import {
    ALL_STATUSES,
    matchesQuery,
    matchesStatus,
    statusOptions,
} from "@/lib/vendor-filters";
import {
    DataTableCard,
    ListFilters,
    MetricGrid,
    PageTitle,
    ResultCount,
    VendorStatus,
    type MetricItem,
} from "@/components/vendor/ui";

// Fleet-wide availability. `vendorVehicles` lists only the vehicles serving
// this vendor, so these counts stay as placeholders until the API lands.
const METRICS: MetricItem[] = [
    { label: "Total Vehicles", value: 24, icon: Truck },
    { label: "Available", value: 9, icon: Truck },
    { label: "On Delivery", value: 12, icon: Truck },
    { label: "Maintenance", value: 3, icon: Truck },
];

const COLUMNS = [
    "Vehicle Number",
    "Type",
    "Rider",
    "Capacity",
    "Status",
    "Last Service",
    "Action",
];

const STATUSES = statusOptions(vendorVehicles, (vehicle) => vehicle.status);

export default function VehiclesPage({
    query = "",
    status = ALL_STATUSES,
}: {
    query?: string;
    status?: string;
}) {
    const vehicles = vendorVehicles.filter(
        (vehicle) =>
            matchesStatus(status, vehicle.status) &&
            matchesQuery(query, vehicle.number, vehicle.type, vehicle.rider)
    );

    return (
        <>
            <PageTitle
                title="Vehicles"
                description="Delivery vehicle availability for your store."
            />

            <MetricGrid items={METRICS} className="mb-6" />

            <DataTableCard
                toolbar={
                    <ListFilters
                        action="/vendor/vehicles"
                        query={query}
                        status={status}
                        statuses={STATUSES}
                        searchPlaceholder="Search by vehicle number, type or rider..."
                    >
                        <ResultCount
                            shown={vehicles.length}
                            total={vendorVehicles.length}
                            noun="vehicles"
                        />
                    </ListFilters>
                }
                headers={COLUMNS}
                isEmpty={vehicles.length === 0}
                emptyMessage="No vehicles match these filters."
            >
                {vehicles.map((vehicle) => (
                    <TableRow key={vehicle.id}>
                        <TableCell className="font-medium">{vehicle.number}</TableCell>
                        <TableCell>{vehicle.type}</TableCell>
                        <TableCell>
                            {vehicle.rider ?? (
                                <span className="text-muted-foreground">Unassigned</span>
                            )}
                        </TableCell>
                        <TableCell>{vehicle.capacity}</TableCell>
                        <TableCell>
                            <VendorStatus value={vehicle.status} />
                        </TableCell>
                        <TableCell>{vehicle.lastService}</TableCell>
                        <TableCell>
                            <Button size="sm" variant="ghost">
                                View
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </DataTableCard>
        </>
    );
}
