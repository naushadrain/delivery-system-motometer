import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deliveryStatusStyles, StatusBadge } from "@/components/dashboard/status-badge";
import { deliveries } from "@/lib/mock-data";

export function ActiveDeliveries() {
    const active = deliveries
        .filter((d) => d.status !== "Delivered")
        .slice(0, 4);

    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">
                            Active Deliveries
                        </CardTitle>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Currently in progress
                        </p>
                    </div>

                    <Button variant="ghost" size="sm" className="text-[#2A6CE7]" render={<Link href="/deliveries" />}>
                        View all
                        <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                <div className="space-y-4">
                    {active.map((delivery) => (
                        <div key={delivery.id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                        {delivery.id}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        {delivery.vendor} &rarr; {delivery.customer}
                                    </p>
                                </div>

                                <StatusBadge status={delivery.status} styles={deliveryStatusStyles} />
                            </div>

                            <div className="mt-3 flex items-start gap-2">
                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6CE7]" />

                                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    {delivery.pickup} &rarr; {delivery.destination}
                                </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#123A9C] to-[#26D9F0] text-[9px] font-bold text-white">
                                        {delivery.rider
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")}
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium">{delivery.rider}</p>
                                        <p className="text-[10px] text-slate-400">
                                            {delivery.vehicle} &middot; ETA {delivery.eta}
                                        </p>
                                    </div>
                                </div>

                                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-[#2A6CE7]">
                                    Track
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
