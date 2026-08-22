"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, ShoppingBag, UserCheck, UserX, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, customerStatusStyles } from "@/components/dashboard/status-badge";
import { customers } from "@/lib/mock-data";

const statusOptions = ["Active", "Inactive"];

export default function CustomersPage() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const total = customers.length;
    const active = customers.filter((c) => c.status === "Active").length;
    const inactive = customers.filter((c) => c.status === "Inactive").length;
    const totalOrders = customers.reduce((sum, c) => sum + c.totalOrders, 0);

    const filtered = useMemo(() => {
        return customers
            .filter((c) => (status === "All" ? true : c.status === status))
            .filter((c) =>
                search.trim() === ""
                    ? true
                    : `${c.name} ${c.location}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            );
    }, [search, status]);

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Management"
                title="Customers"
                subtitle="View customer activity and order history."
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Customers"
                    value={String(total)}
                    icon={Users}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-[#2A6CE7]"
                />
                <StatCard
                    title="Active"
                    value={String(active)}
                    icon={UserCheck}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Inactive"
                    value={String(inactive)}
                    icon={UserX}
                    iconBg="bg-slate-100 dark:bg-slate-800"
                    iconColor="text-slate-500 dark:text-slate-400"
                />
                <StatCard
                    title="Total Orders"
                    value={String(totalOrders)}
                    icon={ShoppingBag}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
            </div>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search customer name or location..."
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
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Customer</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Phone</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Location</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Total Orders</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Total Spent</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                    <th className="px-4 py-3 text-right font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map((customer) => (
                                    <tr key={customer.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{customer.name}</td>
                                        <td className="hidden px-4 py-3 text-slate-500 md:table-cell">{customer.phone}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{customer.location}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">{customer.totalOrders}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{customer.totalSpent}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={customer.status} styles={customerStatusStyles} />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`View ${customer.name}`}
                                                render={<Link href={`/customers/${customer.id}`} />}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}

                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No customers match your filters.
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
