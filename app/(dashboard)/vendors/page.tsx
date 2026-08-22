"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Plus, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, vendorStatusStyles } from "@/components/dashboard/status-badge";
import { vendors } from "@/lib/mock-data";

const statusOptions = ["Active", "Pending", "Suspended"];

export default function VendorsPage() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const total = vendors.length;
    const active = vendors.filter((v) => v.status === "Active").length;
    const pending = vendors.filter((v) => v.status === "Pending").length;
    const suspended = vendors.filter((v) => v.status === "Suspended").length;

    const filtered = useMemo(() => {
        return vendors
            .filter((v) => (status === "All" ? true : v.status === status))
            .filter((v) =>
                search.trim() === ""
                    ? true
                    : `${v.name} ${v.owner} ${v.location}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            );
    }, [search, status]);

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Management"
                title="Vendors"
                subtitle="Manage vendor accounts, approvals and store details."
                actions={
                    <Button
                        className="bg-[#2A6CE7] hover:bg-[#1F5AC9]"
                        render={<Link href="/vendors/add" />}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Vendor
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Vendors"
                    value={String(total)}
                    icon={Store}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-[#2A6CE7]"
                />
                <StatCard
                    title="Active Vendors"
                    value={String(active)}
                    icon={Store}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Pending Approval"
                    value={String(pending)}
                    icon={Store}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
                <StatCard
                    title="Suspended"
                    value={String(suspended)}
                    icon={Store}
                    iconBg="bg-red-50 dark:bg-red-500/10"
                    iconColor="text-red-600 dark:text-red-400"
                />
            </div>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search vendor, owner or location..."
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
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Vendor Name</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Owner</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Phone</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Location</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Orders Today</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                    <th className="px-4 py-3 text-right font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map((vendor) => (
                                    <tr key={vendor.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{vendor.name}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{vendor.owner}</td>
                                        <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{vendor.phone}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{vendor.location}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">{vendor.ordersToday}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={vendor.status} styles={vendorStatusStyles} />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`View ${vendor.name}`}
                                                render={<Link href={`/vendors/${vendor.id}`} />}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}

                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No vendors match your filters.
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
