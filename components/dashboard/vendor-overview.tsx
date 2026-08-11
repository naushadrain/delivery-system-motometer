import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge, vendorStatusStyles } from "@/components/dashboard/status-badge";
import { vendors } from "@/lib/mock-data";

export function VendorOverview() {
    const total = vendors.length;
    const active = vendors.filter((v) => v.status === "Active").length;
    const pending = vendors.filter((v) => v.status === "Pending").length;
    const suspended = vendors.filter((v) => v.status === "Suspended").length;

    const tiles = [
        { label: "Total Vendors", value: total },
        { label: "Active Vendors", value: active },
        { label: "Pending Approval", value: pending },
        { label: "Suspended", value: suspended },
    ];

    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">Vendor Overview</CardTitle>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Snapshot of onboarded vendors
                        </p>
                    </div>

                    <Button variant="ghost" size="sm" className="text-[#2A6CE7]" render={<Link href="/vendors" />}>
                        View all
                        <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                <div className="grid gap-3 sm:grid-cols-4">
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
                                <th className="px-4 py-3 text-left font-medium text-slate-500">Vendor</th>
                                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Owner</th>
                                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Phone</th>
                                <th className="px-4 py-3 text-left font-medium text-slate-500">Location</th>
                                <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Orders Today</th>
                                <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {vendors.slice(0, 5).map((vendor) => (
                                <tr key={vendor.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{vendor.name}</td>
                                    <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{vendor.owner}</td>
                                    <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5" />
                                            {vendor.phone}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{vendor.location}</td>
                                    <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">{vendor.ordersToday}</td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={vendor.status} styles={vendorStatusStyles} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
