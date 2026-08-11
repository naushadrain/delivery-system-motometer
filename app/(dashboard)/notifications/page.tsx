"use client";

import { useMemo, useState } from "react";
import { Bell, CheckCheck, Package, ShoppingCart, Store, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";
import { notifications as initialNotifications, type Notification } from "@/lib/mock-data";

const categoryIcon: Record<Notification["category"], typeof Bell> = {
    vendor: Store,
    rider: Package,
    vehicle: Truck,
    order: ShoppingCart,
    system: Bell,
};

const todayTimes = new Set(["Just now", "5 min ago", "22 min ago", "1 hr ago", "2 hrs ago", "3 hrs ago", "5 hrs ago"]);

export default function NotificationsPage() {
    const [items, setItems] = useState<Notification[]>(initialNotifications);
    const [tab, setTab] = useState("all");

    const filtered = useMemo(() => {
        if (tab === "unread") return items.filter((n) => !n.read);
        return items;
    }, [items, tab]);

    const today = filtered.filter((n) => todayTimes.has(n.time));
    const earlier = filtered.filter((n) => !todayTimes.has(n.time));

    const markAllRead = () => {
        setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const renderGroup = (label: string, group: Notification[]) => {
        if (group.length === 0) return null;

        return (
            <div key={label}>
                <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {label}
                </p>

                <div className="space-y-1">
                    {group.map((notification) => {
                        const Icon = categoryIcon[notification.category];

                        return (
                            <div
                                key={notification.id}
                                className="flex items-start gap-3 rounded-lg px-2 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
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
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Operations"
                title="Notifications"
                subtitle="Stay on top of vendor, rider and system updates."
                actions={
                    <Button variant="outline" onClick={markAllRead}>
                        <CheckCheck className="mr-2 h-4 w-4" />
                        Mark all read
                    </Button>
                }
            />

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
                <CardContent className="space-y-5">
                    <Tabs defaultValue="all" onValueChange={(value) => setTab(value as string)}>
                        <TabsList>
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="unread">
                                Unread ({items.filter((n) => !n.read).length})
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="space-y-6">
                        {renderGroup("Today", today)}
                        {renderGroup("Earlier", earlier)}

                        {filtered.length === 0 && (
                            <p className="py-10 text-center text-sm text-slate-400">
                                You're all caught up.
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
