import { Bike, MapPin, Package, Store } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { areaStats } from "@/lib/mock-data";

export function DeliveryAreas() {
    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                        <MapPin className="h-5 w-5 text-[#2A6CE7]" />
                    </div>

                    <div>
                        <CardTitle className="text-base">Kathmandu Delivery Area</CardTitle>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                            Coverage across the valley &middot; live map coming soon
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                {/* Map-style placeholder */}
                <div className="relative mb-5 flex h-40 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-200 bg-[radial-gradient(circle_at_1px_1px,theme(colors.slate.300)_1px,transparent_0)] bg-[size:18px_18px] dark:border-slate-800 dark:bg-[radial-gradient(circle_at_1px_1px,theme(colors.slate.700)_1px,transparent_0)]">
                    <div className="flex flex-col items-center gap-2 text-slate-400 dark:text-slate-500">
                        <MapPin className="h-6 w-6" />
                        <p className="text-xs">Interactive map will appear here</p>
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {areaStats.map((area) => (
                        <div key={area.area} className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {area.area}
                            </p>

                            <div className="mt-2 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex items-center gap-1"><Package className="h-3.5 w-3.5" /> Active</span>
                                    <span className="font-medium text-slate-700 dark:text-slate-200">{area.activeDeliveries}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="inline-flex items-center gap-1"><Store className="h-3.5 w-3.5" /> Vendors</span>
                                    <span className="font-medium text-slate-700 dark:text-slate-200">{area.vendors}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="inline-flex items-center gap-1"><Bike className="h-3.5 w-3.5" /> Riders</span>
                                    <span className="font-medium text-slate-700 dark:text-slate-200">{area.riders}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
