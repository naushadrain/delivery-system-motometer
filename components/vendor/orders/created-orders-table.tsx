"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { DataTableCard, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

export type VendorOrder = {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    item_count: number;
    total: number;
    payment_status: string;
    order_status: string;
    requires_delivery: boolean;
    created_at: string;
};

export function orderLabel(value: string) {
    return value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function CreatedOrdersTable({ orders, loading, error }: { orders: VendorOrder[]; loading: boolean; error: string }) {
    return <VendorCard className="mb-6"><VendorCardHeader title="Saved Orders" subtitle="Live orders submitted to your vendor account." />
        {error ? <p className="px-6 pb-6 text-sm text-destructive">{error}</p> : <DataTableCard headers={["Order", "Customer", "Items", "Total", "Payment", "Delivery", "Status", "Created", ""]} isEmpty={!loading && orders.length === 0} emptyMessage="No saved orders yet.">{orders.map((order) => <TableRow key={order.id}><TableCell className="font-medium">{order.order_number}</TableCell><TableCell><p>{order.customer_name}</p><p className="text-xs text-muted-foreground">{order.customer_phone}</p></TableCell><TableCell>{order.item_count}</TableCell><TableCell>Rs. {Number(order.total).toLocaleString("en-IN")}</TableCell><TableCell>{orderLabel(order.payment_status)}</TableCell><TableCell>{order.requires_delivery ? "Delivery" : "Pickup"}</TableCell><TableCell>{orderLabel(order.order_status)}</TableCell><TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell><TableCell><Button size="sm" variant="ghost" render={<Link href={`/vendor/orders/${order.id}`} />}>View</Button></TableCell></TableRow>)}</DataTableCard>}
    </VendorCard>;
}
