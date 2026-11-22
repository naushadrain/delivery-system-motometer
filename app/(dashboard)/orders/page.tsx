"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Eye, Plus, RefreshCw, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, orderStatusStyles, paymentStatusStyles } from "@/components/dashboard/status-badge";
import { orders } from "@/lib/mock-data";

const statusOptions = ["Pending", "Processing", "Ready", "Out for Delivery", "Delivered", "Cancelled"];

export default function OrdersPage() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const total = orders.length;
    const pending = orders.filter((o) => o.status === "Pending").length;
    const processing = orders.filter((o) => o.status === "Processing").length;
    const delivered = orders.filter((o) => o.status === "Delivered").length;

    const filtered = useMemo(() => {
        return orders
            .filter((o) => (status === "All" ? true : o.status === status))
            .filter((o) =>
                search.trim() === ""
                    ? true
                    : `${o.id} ${o.vendor} ${o.customer}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            );
    }, [search, status]);

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Operations"
                title="Orders"
                subtitle="View and manage every order placed across the platform."
                actions={
                    <Button
                        className="bg-brand-blue hover:bg-brand-blue-hover"
                        render={<Link href="/orders/add" />}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Create Order
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Orders"
                    value={String(total)}
                    icon={ShoppingBag}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
                />
                <StatCard
                    title="Pending"
                    value={String(pending)}
                    icon={Clock}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
                <StatCard
                    title="Processing"
                    value={String(processing)}
                    icon={RefreshCw}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
                <StatCard
                    title="Delivered"
                    value={String(delivered)}
                    icon={CheckCircle2}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
            </div>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-card">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search order id, vendor or customer..."
                        filters={[
                            {
                                label: "Status",
                                value: status,
                                onChange: setStatus,
                                options: statusOptions,
                            },
                        ]}
                    />

                    <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Order ID</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Vendor</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Customer</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Items</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Amount</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Payment</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Date</th>
                                    <th className="px-4 py-3 text-right font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map((order) => (
                                    <tr key={order.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{order.id}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{order.vendor}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{order.customer}</td>
                                        <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{order.items}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{order.amount}</td>
                                        <td className="hidden px-4 py-3 md:table-cell">
                                            <StatusBadge status={order.payment} styles={paymentStatusStyles} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={order.status} styles={orderStatusStyles} />
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{order.date}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`View ${order.id}`}
                                                render={<Link href={`/orders/${order.id}`} />}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}

                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={9} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No orders match your filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
