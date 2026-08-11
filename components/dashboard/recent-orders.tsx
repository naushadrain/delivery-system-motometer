"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { orderStatusStyles, StatusBadge, paymentStatusStyles } from "@/components/dashboard/status-badge";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { orders } from "@/lib/mock-data";

const statusOptions = ["Pending", "Processing", "Ready", "Out for Delivery", "Delivered", "Cancelled"];

export function RecentOrders() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const filtered = useMemo(() => {
        return orders
            .filter((o) =>
                status === "All" ? true : o.status === status
            )
            .filter((o) =>
                search.trim() === ""
                    ? true
                    : `${o.id} ${o.vendor} ${o.customer}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            )
            .slice(0, 6);
    }, [search, status]);

    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E] xl:col-span-2">
            <CardHeader>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <CardTitle className="text-base">
                            Recent Orders
                        </CardTitle>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Latest orders across all vendors
                        </p>
                    </div>

                    <Button variant="ghost" size="sm" className="w-fit text-[#2A6CE7] hover:text-[#1F5AC9]" render={<Link href="/orders" />}>
                        View all
                        <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                </div>

                <div className="mt-3">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search order, vendor or customer..."
                        filters={[
                            {
                                label: "Status",
                                value: status,
                                onChange: setStatus,
                                options: statusOptions,
                            },
                        ]}
                    />
                </div>
            </CardHeader>

            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-y border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                <th className="px-6 py-3 text-left font-medium text-slate-500">Order</th>
                                <th className="px-6 py-3 text-left font-medium text-slate-500">Vendor</th>
                                <th className="hidden px-6 py-3 text-left font-medium text-slate-500 md:table-cell">Customer</th>
                                <th className="hidden px-6 py-3 text-left font-medium text-slate-500 lg:table-cell">Items</th>
                                <th className="px-6 py-3 text-left font-medium text-slate-500">Amount</th>
                                <th className="hidden px-6 py-3 text-left font-medium text-slate-500 lg:table-cell">Payment</th>
                                <th className="px-6 py-3 text-left font-medium text-slate-500">Status</th>
                                <th className="hidden px-6 py-3 text-left font-medium text-slate-500 xl:table-cell">Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map((order) => (
                                <tr key={order.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                                                <ShoppingBag className="h-4 w-4 text-[#2A6CE7]" />
                                            </div>

                                            <span className="font-semibold text-slate-900 dark:text-white">
                                                {order.id}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{order.vendor}</td>
                                    <td className="hidden px-6 py-4 text-slate-600 dark:text-slate-300 md:table-cell">{order.customer}</td>
                                    <td className="hidden px-6 py-4 text-slate-500 lg:table-cell">{order.items}</td>
                                    <td className="px-6 py-4 font-medium">{order.amount}</td>
                                    <td className="hidden px-6 py-4 lg:table-cell">
                                        <StatusBadge status={order.payment} styles={paymentStatusStyles} />
                                    </td>
                                    <td className="px-6 py-4">
                                        <StatusBadge status={order.status} styles={orderStatusStyles} />
                                    </td>
                                    <td className="hidden px-6 py-4 text-slate-500 xl:table-cell">{order.date}</td>
                                </tr>
                            ))}

                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-6 py-8 text-center text-sm text-slate-400">
                                        No orders match your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
