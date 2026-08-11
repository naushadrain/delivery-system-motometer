import Link from "next/link";
import { Bell, Package, ShoppingCart, Store, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { notifications, type Notification } from "@/lib/mock-data";

const categoryIcon: Record<Notification["category"], typeof Bell> = {
    vendor: Store,
    rider: Package,
    vehicle: Truck,
    order: ShoppingCart,
    system: Bell,
};

export function NotificationsPanel() {
    const unread = notifications.filter((n) => !n.read).length;

    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">Notifications</CardTitle>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {unread} unread updates
                        </p>
                    </div>

                    <Button variant="ghost" size="sm" className="text-[#2A6CE7]" render={<Link href="/notifications" />}>
                        View all
                    </Button>
                </div>
            </CardHeader>

            <CardContent>
                <div className="space-y-1">
                    {notifications.slice(0, 5).map((notification) => {
                        const Icon = categoryIcon[notification.category];

                        return (
                            <div
                                key={notification.id}
                                className="flex items-start gap-3 rounded-lg px-2 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                                    <Icon className="h-4 w-4 text-[#2A6CE7]" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm leading-5 text-slate-700 dark:text-slate-200">
                                        {notification.title}
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-400">
                                        {notification.time}
                                    </p>
                                </div>

                                {!notification.read && (
                                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2A6CE7]" />
                                )}
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
