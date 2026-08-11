import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge, vehicleStatusStyles } from "@/components/dashboard/status-badge";
import { vehicles } from "@/lib/mock-data";

export function FleetOverview() {
    const total = vehicles.length;
    const bikes = vehicles.filter((v) => v.type === "Bike").length;
    const vans = vehicles.filter((v) => v.type === "Van").length;
    const available = vehicles.filter((v) => v.status === "Available").length;
    const maintenance = vehicles.filter((v) => v.status === "Maintenance").length;

    const tiles = [
        { label: "Total Vehicles", value: total },
        { label: "Bikes", value: bikes },
        { label: "Vans", value: vans },
        { label: "Available", value: available },
        { label: "Maintenance", value: maintenance },
    ];

    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">Fleet Overview</CardTitle>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Vehicle status across the fleet
                        </p>
                    </div>

                    <Button variant="ghost" size="sm" className="text-[#2A6CE7]" render={<Link href="/vehicles" />}>
                        View all
                        <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {tiles.map((tile) => (
                        <div key={tile.label} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tile.label}</p>
                            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{tile.value}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-y border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                <th className="px-4 py-3 text-left font-medium text-slate-500">Vehicle Number</th>
                                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Type</th>
                                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Assigned Rider</th>
                                <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Last Service</th>
                            </tr>
                        </thead>

                        <tbody>
                            {vehicles.slice(0, 5).map((vehicle) => (
                                <tr key={vehicle.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{vehicle.number}</td>
                                    <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">{vehicle.type}</td>
                                    <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{vehicle.assignedRider ?? "Unassigned"}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={vehicle.status} styles={vehicleStatusStyles} />
                                    </td>
                                    <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{vehicle.lastService}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
