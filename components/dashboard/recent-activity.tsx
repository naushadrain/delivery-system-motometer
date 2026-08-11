import { Bike, CheckCircle2, ShoppingCart, Truck, UserPlus } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { recentActivity, type ActivityItem } from "@/lib/mock-data";

const iconMap: Record<ActivityItem["icon"], typeof CheckCircle2> = {
    approve: CheckCircle2,
    delivery: Bike,
    order: ShoppingCart,
    vehicle: Truck,
    rider: UserPlus,
};

export function RecentActivity() {
    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <CardTitle className="text-base">Recent Activity</CardTitle>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Latest actions across the network
                </p>
            </CardHeader>

            <CardContent>
                <div className="relative space-y-6 before:absolute before:left-[15px] before:top-1 before:h-[calc(100%-8px)] before:w-px before:bg-slate-100 dark:before:bg-slate-800">
                    {recentActivity.map((activity) => {
                        const Icon = iconMap[activity.icon];

                        return (
                            <div key={activity.id} className="relative flex gap-3">
                                <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 ring-4 ring-white dark:bg-blue-500/10 dark:ring-[#111C2E]">
                                    <Icon className="h-4 w-4 text-[#2A6CE7]" />
                                </div>

                                <div className="min-w-0 pt-1">
                                    <p className="text-sm text-slate-700 dark:text-slate-200">
                                        {activity.description}
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-400">
                                        {activity.user} &middot; {activity.time}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
