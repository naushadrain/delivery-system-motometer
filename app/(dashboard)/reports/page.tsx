import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { RevenueSummary } from "@/components/dashboard/revenue-summary";
import { DeliveryPerformance } from "@/components/dashboard/delivery-performance";
import { StatusBadge, vendorStatusStyles } from "@/components/dashboard/status-badge";
import { vendors } from "@/lib/mock-data";

export default function ReportsPage() {
    const topVendors = [...vendors]
        .sort((a, b) => b.ordersToday - a.ordersToday)
        .slice(0, 6);

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Analytics"
                title="Reports"
                subtitle="Revenue, delivery performance and vendor insights."
                actions={
                    <Button variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                    </Button>
                }
            />

            <RevenueSummary />

            <div className="grid gap-6 xl:grid-cols-2">
                <DeliveryPerformance />

                <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                    <CardHeader>
                        <CardTitle className="text-base">Top Vendors</CardTitle>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Ranked by orders today
                        </p>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-y border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                        <th className="px-6 py-3 text-left font-medium text-slate-500">Vendor</th>
                                        <th className="hidden px-6 py-3 text-left font-medium text-slate-500 sm:table-cell">Location</th>
                                        <th className="px-6 py-3 text-left font-medium text-slate-500">Orders Today</th>
                                        <th className="px-6 py-3 text-left font-medium text-slate-500">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {topVendors.map((vendor) => (
                                        <tr key={vendor.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{vendor.name}</td>
                                            <td className="hidden px-6 py-4 text-slate-600 dark:text-slate-300 sm:table-cell">{vendor.location}</td>
                                            <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{vendor.ordersToday}</td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={vendor.status} styles={vendorStatusStyles} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
