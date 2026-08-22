import { type LucideIcon } from "lucide-react";

import { CardContent } from "@/components/ui/card";
import { VendorCard } from "./vendor-card";

export interface MetricItem {
    label: string;
    value: string | number | undefined;
    icon: LucideIcon;
}

/** Single "icon + label + big number" tile. */
export function MetricCard({ label, value, icon: Icon }: MetricItem) {
    return (
        <VendorCard>
            <CardContent className="flex items-center gap-3 p-4">
                <div className="rounded-lg bg-blue-50 p-2.5 text-[#2A6CE7] dark:bg-blue-500/15">
                    <Icon className="size-5" />
                </div>

                <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-xl font-bold">{value}</p>
                </div>
            </CardContent>
        </VendorCard>
    );
}
