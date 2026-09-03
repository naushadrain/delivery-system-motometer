import Link from "next/link";
import { Download, Plus, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr, orderStatusCounts, vendorOrders } from "@/lib/vendor-data";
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
import { CreatedOrdersTable } from "@/components/vendor/orders/created-orders-table";

// `orderStatusCounts` holds the current open workload; the lifetime totals are
// placeholders until the orders API lands.
const METRICS: MetricItem[] = [
    { label: "Total Orders", value: 1280, icon: ShoppingCart },
    { label: "Pending", value: orderStatusCounts.Pending, icon: ShoppingCart },
    { label: "Processing", value: orderStatusCounts.Processing, icon: ShoppingCart },
    { label: "Ready", value: orderStatusCounts.Ready, icon: ShoppingCart },
    { label: "Delivered", value: 1156, icon: ShoppingCart },
];

const COLUMNS = [
    "Order ID",
    "Customer",
    "Products",
    "Amount",
    "Payment",
    "Delivery",
    "Status",
    "Date",
    "Action",
];

const STATUSES = statusOptions(vendorOrders, (order) => order.status);

export function OrdersPage({
    query = "",
    status = ALL_STATUSES,
}: {
    query?: string;
    status?: string;
}) {
    const orders = vendorOrders.filter(
        (order) =>
            matchesStatus(status, order.status) &&
            matchesQuery(query, order.id, order.customer, order.customerPhone)
    );

    return (
        <>
            <PageTitle
                title="Orders"
                description="Manage customer orders and prepare them for delivery."
                action={
                    <div className="flex gap-2">
                        <Button variant="outline">
                            <Download />
                            Export
                        </Button>

                        <Button render={<Link href="/vendor/orders/create" />}>
                            <Plus />
                            Create Order
                        </Button>
                    </div>
                }
            />

            <MetricGrid
                items={METRICS}
                columns="grid-cols-2 lg:grid-cols-5"
                className="mb-6"
            />

            <CreatedOrdersTable />

            <ListFilters
                action="/vendor/orders"
                query={query}
                status={status}
                statuses={STATUSES}
                searchPlaceholder="Search by order ID, customer or phone..."
            />

            <ResultCount
                shown={orders.length}
                total={vendorOrders.length}
                noun="orders"
            />

            <DataTableCard
                headers={COLUMNS}
                isEmpty={orders.length === 0}
                emptyMessage="No orders match these filters."
            >
                {orders.map((order) => (
                    <TableRow key={order.id}>
                        <TableCell>
                            <EntityLink href={`/vendor/orders/${order.id}`}>
                                {order.id}
                            </EntityLink>
                        </TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.itemCount} items</TableCell>
                        <TableCell className="tabular-nums">
                            {formatNpr(order.amount)}
                        </TableCell>
                        <TableCell>
                            <VendorStatus value={order.payment} />
                        </TableCell>
                        <TableCell>{order.delivery}</TableCell>
                        <TableCell>
                            <VendorStatus value={order.status} />
                        </TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell>
                            <Button
                                size="sm"
                                variant="ghost"
                                render={<Link href={`/vendor/orders/${order.id}`} />}
                            >
                                View
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </DataTableCard>
        </>
    );
}
