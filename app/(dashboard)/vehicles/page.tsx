"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Plus, Truck, Bike, CheckCircle2, Wrench } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, vehicleStatusStyles } from "@/components/dashboard/status-badge";
import { vehicles } from "@/lib/mock-data";

const statusOptions = ["Available", "Assigned", "On Delivery", "Maintenance", "Inactive"];

export default function VehiclesPage() {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    const total = vehicles.length;
    const bikes = vehicles.filter((v) => v.type === "Bike").length;
    const vans = vehicles.filter((v) => v.type === "Van").length;
    const available = vehicles.filter((v) => v.status === "Available").length;
    const maintenance = vehicles.filter((v) => v.status === "Maintenance").length;

    const filtered = useMemo(() => {
        return vehicles
            .filter((v) => (status === "All" ? true : v.status === status))
            .filter((v) =>
                search.trim() === ""
                    ? true
                    : `${v.number} ${v.assignedRider ?? ""}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            );
    }, [search, status]);

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Management"
                title="Vehicles"
                subtitle="Monitor your fleet, assignments and maintenance schedule."
                actions={
                    <Button
                        className="bg-brand-blue hover:bg-brand-blue-hover"
                        render={<Link href="/vehicles/add" />}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Vehicle
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <StatCard
                    title="Total Vehicles"
                    value={String(total)}
                    icon={Truck}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
                />
                <StatCard
                    title="Bikes"
                    value={String(bikes)}
                    icon={Bike}
                    iconBg="bg-cyan-50 dark:bg-cyan-500/10"
                    iconColor="text-cyan-600 dark:text-cyan-400"
                />
                <StatCard
                    title="Vans"
                    value={String(vans)}
                    icon={Truck}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
                <StatCard
                    title="Available"
                    value={String(available)}
                    icon={CheckCircle2}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Maintenance"
                    value={String(maintenance)}
                    icon={Wrench}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
            </div>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-card">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search vehicle number or rider..."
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
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Vehicle Number</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Type</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Assigned Rider</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Last Service</th>
                                    <th className="px-4 py-3 text-right font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map((vehicle) => (
                                    <tr key={vehicle.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{vehicle.number}</td>
                                        <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">{vehicle.type}</td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                            {vehicle.assignedRider ?? "Unassigned"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={vehicle.status} styles={vehicleStatusStyles} />
                                        </td>
                                        <td className="hidden px-4 py-3 text-slate-500 md:table-cell">{vehicle.lastService}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`View ${vehicle.number}`}
                                                render={<Link href={`/vehicles/${vehicle.id}`} />}
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}

                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No vehicles match your filters.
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
