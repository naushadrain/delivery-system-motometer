"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Plus, Users, CheckCircle2, Bike, WifiOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, riderStatusStyles } from "@/components/dashboard/status-badge";
import { riders } from "@/lib/mock-data";

const statusOptions = ["Available", "On Delivery", "Offline"];

export default function RidersPage() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const total = riders.length;
    const available = riders.filter((r) => r.status === "Available").length;
    const onDelivery = riders.filter((r) => r.status === "On Delivery").length;
    const offline = riders.filter((r) => r.status === "Offline").length;

    const filtered = useMemo(() => {
        return riders
            .filter((r) => (status === "All" ? true : r.status === status))
            .filter((r) =>
                search.trim() === ""
                    ? true
                    : `${r.name} ${r.location}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            );
    }, [search, status]);

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Management"
                title="Riders"
                subtitle="Track rider availability, vehicles and performance."
                actions={
                    <Button
                        className="bg-brand-blue hover:bg-brand-blue-hover"
                        render={<Link href="/riders/add" />}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Rider
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Riders"
                    value={String(total)}
                    icon={Users}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
                />
                <StatCard
                    title="Available"
                    value={String(available)}
                    icon={CheckCircle2}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="On Delivery"
                    value={String(onDelivery)}
                    icon={Bike}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-blue-600 dark:text-blue-400"
                />
                <StatCard
                    title="Offline"
                    value={String(offline)}
                    icon={WifiOff}
                    iconBg="bg-slate-100 dark:bg-slate-800"
                    iconColor="text-slate-500 dark:text-slate-400"
                />
            </div>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-card">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search rider or location..."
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
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Rider</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Vehicle</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Current Location</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Last Active</th>
                                    <th className="px-4 py-3 text-right font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map((rider) => (
                                    <tr key={rider.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-primary dark:bg-blue-500/10 dark:text-brand-cyan">
                                                    {rider.initials}
                                                </div>
                                                <span className="font-medium text-slate-900 dark:text-white">
                                                    {rider.name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{rider.vehicle}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{rider.location}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={rider.status} styles={riderStatusStyles} />
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{rider.lastActive}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`View ${rider.name}`}
                                                render={<Link href={`/riders/${rider.id}`} />}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}

                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No riders match your filters.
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
