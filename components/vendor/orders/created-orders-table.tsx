"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { authFetch } from "@/lib/auth-client";
import { DataTableCard, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

type CreatedOrder = { id: string; order_number: string; customer_name: string; customer_phone: string; item_count: number; total: number; payment_status: string; order_status: string; requires_delivery: boolean; created_at: string };

export function CreatedOrdersTable() {
    const [orders, setOrders] = useState<CreatedOrder[]>([]);
    const [error, setError] = useState("");
    useEffect(() => { let active = true; authFetch("/api/vendor/orders").then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.message); if (active) setOrders(data.orders); }).catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Unable to load saved orders."); }); return () => { active = false; }; }, []);
    if (error) return <p className="mb-6 text-sm text-destructive">{error}</p>;
    if (!orders.length) return null;
    return <VendorCard className="mb-6"><VendorCardHeader title="Saved Orders" subtitle="Orders submitted to your vendor account." /><DataTableCard headers={["Order", "Customer", "Items", "Total", "Payment", "Delivery", "Status", "Created", ""]}>{orders.map((order) => <TableRow key={order.id}><TableCell className="font-medium">{order.order_number}</TableCell><TableCell><p>{order.customer_name}</p><p className="text-xs text-muted-foreground">{order.customer_phone}</p></TableCell><TableCell>{order.item_count}</TableCell><TableCell>Rs. {Number(order.total).toLocaleString("en-IN")}</TableCell><TableCell>{order.payment_status}</TableCell><TableCell>{order.requires_delivery ? "Delivery" : "Pickup"}</TableCell><TableCell>{order.order_status}</TableCell><TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell><TableCell><Button size="sm" variant="ghost" render={<Link href={`/vendor/orders/${order.id}`} />}>View</Button></TableCell></TableRow>)}</DataTableCard></VendorCard>;
}
