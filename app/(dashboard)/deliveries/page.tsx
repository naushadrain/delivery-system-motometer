"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Navigation, Plus, UserCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, deliveryStatusStyles } from "@/components/dashboard/status-badge";
import { deliveries } from "@/lib/mock-data";

const tabs = [
    { value: "all", label: "All" },
    { value: "Pending", label: "Pending" },
    { value: "Assigned", label: "Assigned" },
    { value: "On the Way", label: "On the Way" },
    { value: "Delivered", label: "Completed" },
];

export default function DeliveriesPage() {
    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("all");

    const pending = deliveries.filter((d) => d.status === "Pending").length;
    const assigned = deliveries.filter((d) => d.status === "Assigned").length;
    const onTheWay = deliveries.filter((d) => d.status === "On the Way").length;
    const delivered = deliveries.filter((d) => d.status === "Delivered").length;

    const filtered = useMemo(() => {
        return deliveries
            .filter((d) => (activeTab === "all" ? true : d.status === activeTab))
            .filter((d) =>
                search.trim() === ""
                    ? true
                    : `${d.id} ${d.vendor} ${d.customer}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            );
    }, [search, activeTab]);

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Operations"
                title="Deliveries"
                subtitle="Track every delivery from pickup to drop-off."
                actions={
                    <Button
                        className="bg-[#2A6CE7] hover:bg-[#1F5AC9]"
                        render={<Link href="/deliveries/add" />}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Create Delivery
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Pending"
                    value={String(pending)}
                    icon={Clock}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
                <StatCard
                    title="Assigned"
                    value={String(assigned)}
                    icon={UserCheck}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
                <StatCard
                    title="On the Way"
                    value={String(onTheWay)}
                    icon={Navigation}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-[#2A6CE7]"
                />
                <StatCard
                    title="Delivered"
                    value={String(delivered)}
                    icon={CheckCircle2}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
            </div>

            <Tabs
                value={activeTab}
                onValueChange={(value) => setActiveTab(value as string)}
            >
                <TabsList>
                    {tabs.map((tab) => (
                        <TabsTrigger key={tab.value} value={tab.value}>
                            {tab.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search delivery id, vendor or customer..."
                    />

                    <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Delivery ID</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Vendor</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Customer</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Pickup</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Destination</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Rider</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Vehicle</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">ETA</th>
                                    <th className="px-4 py-3 text-right font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map((delivery) => (
                                    <tr key={delivery.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{delivery.id}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{delivery.vendor}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{delivery.customer}</td>
                                        <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{delivery.pickup}</td>
                                        <td className="hidden px-4 py-3 text-slate-500 md:table-cell">{delivery.destination}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 lg:table-cell">{delivery.rider}</td>
                                        <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{delivery.vehicle}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={delivery.status} styles={deliveryStatusStyles} />
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{delivery.eta}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 px-2 text-xs text-[#2A6CE7]"
                                                render={<Link href={`/deliveries/${delivery.id}`} />}
                                            >
                                                Track
                                            </Button>
                                        </td>
                                    </tr>
                                ))}

                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={10} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No deliveries match your filters.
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
