"use client";

import Link from "next/link";
import { Download, Plus, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";

import { CreatedOrdersTable, orderLabel, type VendorOrder } from "@/components/vendor/orders/created-orders-table";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { DataTableCard, EntityLink, ListFilters, MetricGrid, PageTitle, ResultCount, VendorStatus, type MetricItem } from "@/components/vendor/ui";
import { authFetch } from "@/lib/auth-client";
import { formatNpr } from "@/lib/vendor-data";
import { ALL_STATUSES, matchesQuery, matchesStatus, statusOptions } from "@/lib/vendor-filters";

const COLUMNS = ["Order ID", "Customer", "Products", "Amount", "Payment", "Delivery", "Status", "Date", "Action"];

export function OrdersPage({ query = "", status = ALL_STATUSES }: { query?: string; status?: string }) {
    const [allOrders, setAllOrders] = useState<VendorOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        const loadOrders = async () => {
            try {
                const response = await authFetch("/api/vendor/orders", { cache: "no-store" });
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "Unable to load orders.");
                if (active) {
                    setAllOrders(data.orders);
                    setError("");
                }
            } catch (reason) {
                if (active) setError(reason instanceof Error ? reason.message : "Unable to load orders.");
            } finally {
                if (active) setLoading(false);
            }
        };
        void loadOrders();
        const refresh = window.setInterval(loadOrders, 15_000);
        return () => { active = false; window.clearInterval(refresh); };
    }, []);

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
        <PageTitle title="Orders" description="Manage customer orders and prepare them for delivery." action={<div className="flex gap-2"><Button variant="outline"><Download />Export</Button><Button render={<Link href="/vendor/orders/create" />}><Plus />Create Order</Button></div>} />
        <MetricGrid items={metrics} columns="grid-cols-2 lg:grid-cols-5" className="mb-6" />
        <CreatedOrdersTable orders={allOrders} loading={loading} error={error} />


        <DataTableCard
            headers={COLUMNS}
            isEmpty={Boolean(error) || orders.length === 0}
            emptyMessage={error || (loading ? "Loading orders?" : "No orders match these filters.")}
            toolbar={
                <ListFilters action="/vendor/orders" query={query} status={status} statuses={statuses} searchPlaceholder="Search by order ID, customer or phone...">
                    <ResultCount shown={orders.length} total={allOrders.length} noun="orders" />
                </ListFilters>
            }
        >
            {orders.map((order) => <TableRow key={order.id}><TableCell><EntityLink href={`/vendor/orders/${order.id}`}>{order.order_number}</EntityLink></TableCell><TableCell>{order.customer_name}</TableCell><TableCell>{order.item_count} items</TableCell><TableCell className="tabular-nums">{formatNpr(Number(order.total))}</TableCell><TableCell><VendorStatus value={orderLabel(order.payment_status)} /></TableCell><TableCell>{order.requires_delivery ? "Delivery" : "Pickup"}</TableCell><TableCell><VendorStatus value={orderLabel(order.order_status)} /></TableCell><TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell><TableCell><Button size="sm" variant="ghost" render={<Link href={`/vendor/orders/${order.id}`} />}>View</Button></TableCell></TableRow>)}
        </DataTableCard>
    </>;
}
