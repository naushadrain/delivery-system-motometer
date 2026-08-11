import { DollarSign } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { revenueByDay, revenueByMonth, revenueByWeek, revenueSummary } from "@/lib/mock-data";

const summaryTiles = [
    { label: "Today's Revenue", value: revenueSummary.today },
    { label: "This Week", value: revenueSummary.week },
    { label: "This Month", value: revenueSummary.month },
    { label: "Total Revenue", value: revenueSummary.total },
];

function BarChart({ data }: { data: { label: string; value: number }[] }) {
    const max = Math.max(...data.map((d) => d.value));

    return (
        <div className="flex h-40 items-end gap-3">
            {data.map((point) => (
                <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex h-32 w-full items-end">
                        <div
                            className="w-full rounded-t-md bg-gradient-to-t from-[#123A9C] to-[#26D9F0] transition-all"
                            style={{ height: `${(point.value / max) * 100}%` }}
                        />
                    </div>

                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {point.label}
                    </span>
                </div>
            ))}
        </div>
    );
}

export function RevenueSummary() {
    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 dark:bg-green-500/10">
                        <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>

                    <div>
                        <CardTitle className="text-base">Revenue Summary</CardTitle>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                            All figures in Nepalese Rupees (Rs.)
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {summaryTiles.map((tile) => (
                        <div key={tile.label} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                            <p className="text-xs text-slate-500 dark:text-slate-400">{tile.label}</p>
                            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{tile.value}</p>
                        </div>
                    ))}
                </div>

                <Tabs defaultValue="daily" className="mt-6">
                    <TabsList>
                        <TabsTrigger value="daily">Daily</TabsTrigger>
                        <TabsTrigger value="weekly">Weekly</TabsTrigger>
                        <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    </TabsList>

                    <TabsContent value="daily" className="mt-5">
                        <BarChart data={revenueByDay} />
                    </TabsContent>

                    <TabsContent value="weekly" className="mt-5">
                        <BarChart data={revenueByWeek} />
                    </TabsContent>

                    <TabsContent value="monthly" className="mt-5">
                        <BarChart data={revenueByMonth} />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
