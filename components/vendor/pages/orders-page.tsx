import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { orderLabel, type VendorOrder } from "@/lib/vendor-order-list";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { DataTableCard, EntityLink, ListFilters, MetricGrid, ResultCount, VendorStatus, type MetricItem } from "@/components/vendor/ui";
import { OrdersExport } from "@/components/vendor/orders/orders-export";
import { formatDeliveryDate } from "@/lib/vendor-delivery-data";
import { formatNpr } from "@/lib/vendor-data";
import { ALL_STATUSES, matchesQuery, matchesStatus, statusOptions } from "@/lib/vendor-filters";

const COLUMNS = ["Order ID", "Customer", "Products", "Amount", "Payment", "Delivery", "Status", "Date", "Action"];

export function OrdersPage({ orders: allOrders, query = "", status = ALL_STATUSES }: { orders: VendorOrder[]; query?: string; status?: string }) {
    const orders = allOrders.filter((order) => matchesStatus(status, orderLabel(order.order_status)) && matchesQuery(query, order.order_number, order.customer_name, order.customer_phone));
    const metrics: MetricItem[] = [
        { label: "Total Orders", value: allOrders.length, icon: ShoppingCart },
        { label: "Pending", value: allOrders.filter((order) => order.order_status === "PENDING").length, icon: ShoppingCart },
        { label: "Processing", value: allOrders.filter((order) => order.order_status === "PROCESSING").length, icon: ShoppingCart },
        { label: "Ready", value: allOrders.filter((order) => order.order_status === "READY").length, icon: ShoppingCart },
        { label: "Delivered", value: allOrders.filter((order) => order.order_status === "DELIVERED").length, icon: ShoppingCart },
    ];
    const statuses = statusOptions(allOrders, (order) => orderLabel(order.order_status));

    return <>
        <MetricGrid items={metrics} columns="grid-cols-2 lg:grid-cols-5" className="mb-6" />

        <DataTableCard
            headers={COLUMNS}
            isEmpty={orders.length === 0}
            emptyMessage="No orders match these filters."
            toolbar={
                <ListFilters action="/vendor/orders" query={query} status={status} statuses={statuses} searchPlaceholder="Search by order ID, customer or phone...">
                    <div className="flex items-center justify-between gap-2"><ResultCount shown={orders.length} total={allOrders.length} noun="orders" /><OrdersExport headers={COLUMNS.slice(0, -1)} orders={orders} /></div>
                </ListFilters>
            }
        >
            {orders.map((order) => <TableRow key={order.id}><TableCell><EntityLink href={`/vendor/orders/${order.id}`}>{order.order_number}</EntityLink></TableCell><TableCell>{order.customer_name}</TableCell><TableCell>{order.item_count} items</TableCell><TableCell className="tabular-nums">{formatNpr(Number(order.total))}</TableCell><TableCell><VendorStatus value={orderLabel(order.payment_status)} /></TableCell><TableCell>{order.requires_delivery ? "Delivery" : "Pickup"}</TableCell><TableCell><VendorStatus value={orderLabel(order.order_status)} /></TableCell><TableCell>{formatDeliveryDate(order.created_at)}</TableCell><TableCell><Button size="sm" variant="ghost" render={<Link href={`/vendor/orders/${order.id}`} />}>View</Button></TableCell></TableRow>)}
        </DataTableCard>
    </>;
}
