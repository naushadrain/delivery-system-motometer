import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { riders } from "@/lib/mock-data";

const statusDot: Record<string, string> = {
    Available: "bg-green-500",
    "On Delivery": "bg-[#2A6CE7]",
    Offline: "bg-slate-400",
};

export function RiderAvailability() {
    const total = riders.length;
    const available = riders.filter((r) => r.status === "Available").length;
    const onDelivery = riders.filter((r) => r.status === "On Delivery").length;
    const offline = riders.filter((r) => r.status === "Offline").length;

    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">
                            Rider Availability
                        </CardTitle>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {total} total riders
                        </p>
                    </div>

                    <Button variant="ghost" size="sm" className="text-[#2A6CE7]" render={<Link href="/riders" />}>
                        View all
                        <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                <div className="space-y-4">
                    {riders.slice(0, 4).map((rider) => (
                        <div key={rider.id} className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#123A9C] to-[#26D9F0] text-xs font-bold text-white">
                                    {rider.initials}
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                        {rider.name}
                                    </p>

                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        {rider.vehicle} &middot; {rider.location}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className={`h-2 w-2 rounded-full ${statusDot[rider.status]}`} />

                                <span className="hidden text-xs text-slate-500 sm:inline">
                                    {rider.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <Separator className="my-5" />

                <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg bg-green-50 p-3 dark:bg-green-500/10">
                        <p className="text-xs text-green-600 dark:text-green-400">Available</p>
                        <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">{available}</p>
                    </div>

                    <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-500/10">
                        <p className="text-xs text-blue-600 dark:text-blue-400">On Delivery</p>
                        <p className="mt-1 text-lg font-bold text-blue-700 dark:text-blue-400">{onDelivery}</p>
                    </div>

                    <div className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Offline</p>
                        <p className="mt-1 text-lg font-bold text-slate-700 dark:text-slate-300">{offline}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
