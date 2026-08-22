import Link from "next/link";
import { ChevronRight, Plus, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { deliveryStatusCounts, vendorDeliveries } from "@/lib/vendor-data";
import {
    ALL_STATUSES,
    matchesQuery,
    matchesStatus,
    statusOptions,
} from "@/lib/vendor-filters";
import {
    DataTableCard,
    EntityLink,
    ListFilters,
    MetricGrid,
    PageTitle,
    ResultCount,
    VendorStatus,
    type MetricItem,
} from "@/components/vendor/ui";

// Lifetime figures across all deliveries. `deliveryStatusCounts` only covers
// the current open workload, so the totals stay as placeholders for now.
const METRICS: MetricItem[] = [
    { label: "Total", value: 1168, icon: Truck },
    { label: "Pending", value: 12, icon: Truck },
    { label: "Assigned", value: 8, icon: Truck },
    { label: "On the Way", value: deliveryStatusCounts["On the Way"], icon: Truck },
    { label: "Delivered", value: deliveryStatusCounts.Delivered, icon: Truck },
];

const COLUMNS = [
    "Delivery ID",
    "Order",
    "Customer",
    "Route",
    "Rider",
    "Vehicle",
    "Status",
    "ETA",
    "Action",
];

const STATUSES = statusOptions(vendorDeliveries, (delivery) => delivery.status);

export function DeliveriesPage({
    query = "",
    status = ALL_STATUSES,
}: {
    query?: string;
    status?: string;
}) {
    const deliveries = vendorDeliveries.filter(
        (delivery) =>
            matchesStatus(status, delivery.status) &&
            matchesQuery(
                query,
                delivery.id,
                delivery.orderId,
                delivery.customer,
                delivery.rider,
                delivery.destination
            )
    );

    return (
        <>
            <PageTitle
                title="Deliveries"
                description="Monitor every request from pickup to proof of delivery."
                action={
                    <Button render={<Link href="/vendor/deliveries/create" />}>
                        <Plus />
                        Request Delivery
                    </Button>
                }
            />

            <MetricGrid
                items={METRICS}
                columns="grid-cols-2 lg:grid-cols-5"
                className="mb-6"
            />

            <ListFilters
                action="/vendor/deliveries"
                query={query}
                status={status}
                statuses={STATUSES}
                searchPlaceholder="Search by delivery, order, customer or rider..."
            />

            <ResultCount
                shown={deliveries.length}
                total={vendorDeliveries.length}
                noun="deliveries"
            />

            <DataTableCard
                headers={COLUMNS}
                isEmpty={deliveries.length === 0}
                emptyMessage="No deliveries match these filters."
            >
                {deliveries.map((delivery) => (
                    <TableRow key={delivery.id}>
                        <TableCell>
                            <EntityLink href={`/vendor/deliveries/${delivery.id}`}>
                                {delivery.id}
                            </EntityLink>
                        </TableCell>
                        <TableCell>{delivery.orderId}</TableCell>
                        <TableCell>{delivery.customer}</TableCell>
                        <TableCell>
                            <span className="flex items-center gap-1 text-muted-foreground">
                                {delivery.pickup}
                                <ChevronRight aria-hidden className="size-3" />
                                <span className="text-foreground">
                                    {delivery.destination}
                                </span>
                            </span>
                        </TableCell>
                        <TableCell>{delivery.rider}</TableCell>
                        <TableCell>{delivery.vehicle}</TableCell>
                        <TableCell>
                            <VendorStatus value={delivery.status} />
                        </TableCell>
                        <TableCell>{delivery.eta}</TableCell>
                        <TableCell>
                            <Button
                                size="sm"
                                variant="ghost"
                                render={
                                    <Link href={`/vendor/deliveries/${delivery.id}`} />
                                }
                            >
                                Track
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </DataTableCard>
        </>
    );
}
