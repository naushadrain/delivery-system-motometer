import { Gauge } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deliveryPerformance } from "@/lib/mock-data";

export function DeliveryPerformance() {
    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                        <Gauge className="h-5 w-5 text-[#2A6CE7]" />
                    </div>

                    <div>
                        <CardTitle className="text-base">Delivery Performance</CardTitle>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                            Key delivery quality metrics
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                <div className="space-y-5">
                    {deliveryPerformance.map((metric) => (
                        <div key={metric.label}>
                            <div className="mb-1.5 flex items-center justify-between text-sm">
                                <span className="text-slate-600 dark:text-slate-300">{metric.label}</span>
                                <span className="font-semibold text-slate-900 dark:text-white">
                                    {metric.display ?? `${metric.value}${metric.suffix ?? ""}`}
                                </span>
                            </div>

                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                <div
                                    className={`h-full rounded-full ${metric.color}`}
                                    style={{ width: `${Math.min(metric.value, 100)}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
