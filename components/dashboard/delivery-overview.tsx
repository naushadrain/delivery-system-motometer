import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, MapPin, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deliveries } from "@/lib/mock-data";

const statusMeta = [
    { status: "Pending", icon: Clock3, className: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-500/10", bar: "bg-amber-500" },
    { status: "Assigned", icon: Users, className: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50 dark:bg-indigo-500/10", bar: "bg-indigo-500" },
    { status: "On the Way", icon: MapPin, className: "text-[#2A6CE7]", bg: "bg-blue-50 dark:bg-blue-500/10", bar: "bg-[#2A6CE7]" },
    { status: "Delivered", icon: CheckCircle2, className: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-500/10", bar: "bg-green-500" },
] as const;

export function DeliveryOverview() {
    const counts = statusMeta.map((meta) => ({
        ...meta,
        value: deliveries.filter((d) => d.status === meta.status).length,
    }));

    const total = counts.reduce((sum, c) => sum + c.value, 0) || 1;

    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">
                            Today's Deliveries
                        </CardTitle>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Current delivery status overview
                        </p>
                    </div>

                    <Button variant="ghost" size="sm" className="text-[#2A6CE7] hover:text-[#1F5AC9]" render={<Link href="/deliveries" />}>
                        View all
                        <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {counts.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.status}
                                className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 dark:border-slate-800"
                            >
                                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.bg}`}>
                                    <Icon className={`h-5 w-5 ${item.className}`} />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {item.status}
                                    </p>

                                    <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                                        {item.value}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Visual status distribution */}
                <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    {counts.map((item) => (
                        <div
                            key={item.status}
                            className={item.bar}
                            style={{ width: `${(item.value / total) * 100}%` }}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
