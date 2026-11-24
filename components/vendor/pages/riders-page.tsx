import { Bike, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { vendorRiders } from "@/lib/vendor-data";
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

// Fleet-wide availability. `vendorRiders` lists only the riders assigned to
// this vendor, so these counts stay as placeholders until the API lands.
const METRICS: MetricItem[] = [
    { label: "Available", value: 8, icon: Bike },
    { label: "On Delivery", value: 12, icon: Bike },
    { label: "Offline", value: 3, icon: Bike },
];

const COLUMNS = [
    "Rider",
    "Phone",
    "Vehicle",
    "Current Area",
    "Status",
    "Deliveries",
    "Rating",
    "Action",
];

const STATUSES = statusOptions(vendorRiders, (rider) => rider.status);

export function RidersPage({
    query = "",
    status = ALL_STATUSES,
}: {
    query?: string;
    status?: string;
}) {
    const riders = vendorRiders.filter(
        (rider) =>
            matchesStatus(status, rider.status) &&
            matchesQuery(
                query,
                rider.name,
                rider.phone,
                rider.vehicleNumber,
                rider.area
            )
    );

    return (
        <>
            <PageTitle
                title="Riders"
                description="Available delivery riders serving your Kathmandu Mart orders."
            />

            <MetricGrid items={METRICS} columns="grid-cols-3" className="mb-6" />

            <DataTableCard
                toolbar={
                    <ListFilters
                        action="/vendor/riders"
                        query={query}
                        status={status}
                        statuses={STATUSES}
                        searchPlaceholder="Search by rider, phone, vehicle or area..."
                    >
                        <ResultCount
                            shown={riders.length}
                            total={vendorRiders.length}
                            noun="riders"
                        />
                    </ListFilters>
                }
                headers={COLUMNS}
                isEmpty={riders.length === 0}
                emptyMessage="No riders match these filters."
            >
                {riders.map((rider) => (
                    <TableRow key={rider.id}>
                        <TableCell>
                            <span className="flex items-center gap-2">
                                <span className="flex size-7 items-center justify-center rounded-full bg-brand-blue text-[10px] font-bold text-white">
                                    {rider.initials}
                                </span>
                                <span className="font-medium">{rider.name}</span>
                            </span>
                        </TableCell>
                        <TableCell>{rider.phone}</TableCell>
                        <TableCell>
                            {rider.vehicle}
                            <span className="block text-xs text-muted-foreground">
                                {rider.vehicleNumber}
                            </span>
                        </TableCell>
                        <TableCell>{rider.area}</TableCell>
                        <TableCell>
                            <VendorStatus value={rider.status} />
                        </TableCell>
                        <TableCell className="tabular-nums">
                            {rider.deliveries}
                        </TableCell>
                        <TableCell>
                            <span className="flex items-center gap-1 tabular-nums">
                                <Star
                                    aria-hidden
                                    className="size-3.5 fill-amber-400 text-amber-400"
                                />
                                {rider.rating}
                            </span>
                        </TableCell>
                        <TableCell>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={rider.status !== "Available"}
                            >
                                Assign
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </DataTableCard>
        </>
    );
}
