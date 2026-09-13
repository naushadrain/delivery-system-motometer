"use client";

import { useEffect, useState } from "react";
import { Bell, Package, Truck, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authFetch } from "@/lib/auth-client";
import type { VendorNotification } from "@/lib/vendor-notifications";
import { PageTitle, VendorCard } from "@/components/vendor/ui";

const tabs: { key: string; label: string; category?: VendorNotification["category"] }[] = [
    { key: "All", label: "All" }, { key: "Orders", label: "Orders", category: "Orders" },
    { key: "Deliveries", label: "Deliveries", category: "Deliveries" }, { key: "Payments", label: "Payments", category: "Payments" },
    { key: "System", label: "System", category: "System" },
];

const categoryIcons: Record<VendorNotification["category"], typeof Bell> = {
    Orders: Package, Deliveries: Truck, Payments: Wallet, System: Bell,
};

function relativeTime(createdAt: string) {
    const seconds = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / 1_000));
    if (seconds < 60) return "Just now";
    if (seconds < 3_600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86_400) return `${Math.floor(seconds / 3_600)} hr ago`;
    return `${Math.floor(seconds / 86_400)} day${seconds >= 172_800 ? "s" : ""} ago`;
}

function NotificationRow({ notification }: { notification: VendorNotification }) {
    const Icon = categoryIcons[notification.category];
    return <VendorCard className={notification.read ? undefined : "ring-2 ring-[#2A6CE7]/25"}>
        <CardContent className="flex gap-4 p-4"><div className="h-fit rounded-full bg-blue-50 p-2 text-[#2A6CE7] dark:bg-blue-500/15"><Icon aria-hidden className="size-5" /></div>
            <div className="flex-1"><div className="flex justify-between gap-4"><p className="font-semibold">{notification.title}{!notification.read && <span aria-label="Unread" className="ml-2 inline-block size-2 align-middle rounded-full bg-[#2A6CE7]" />}</p><span className="shrink-0 text-xs text-muted-foreground">{relativeTime(notification.createdAt)}</span></div>
                <p className="mt-1 text-sm text-muted-foreground">{notification.description}</p><Badge className="mt-2" variant="outline">{notification.category}</Badge>
            </div>
        </CardContent>
    </VendorCard>;
}

/** Initial notifications are SSR; this client boundary polls the scoped API for live changes. */
export function NotificationsPage({ notifications: initialNotifications }: { notifications: VendorNotification[] }) {
    const [notifications, setNotifications] = useState(initialNotifications);
    const [isMarkingRead, setIsMarkingRead] = useState(false);
    const unreadCount = notifications.filter((notification) => !notification.read).length;

    useEffect(() => {
        let active = true;
        const refresh = async () => {
            try {
                const response = await authFetch("/api/vendor/notifications", { cache: "no-store" });
                if (!response.ok) return;
                const data = await response.json() as { notifications: VendorNotification[] };
                if (active) setNotifications(data.notifications);
            } catch {
                // Keep the server-rendered state visible during a temporary network failure.
            }
        };
        const timer = window.setInterval(refresh, 5_000);
        return () => { active = false; window.clearInterval(timer); };
    }, []);

    const markAllRead = async () => {
        setIsMarkingRead(true);
        try {
            const response = await authFetch("/api/vendor/notifications", { method: "PATCH", cache: "no-store" });
            if (response.ok) setNotifications((current) => current.map((notification) => ({ ...notification, read: true })));
        } finally {
            setIsMarkingRead(false);
        }
    };

    return <><PageTitle title="Notifications" description={unreadCount > 0 ? `${unreadCount} unread · orders, deliveries and store alerts.` : "You’re all caught up on orders and deliveries."} action={<Button variant="outline" disabled={unreadCount === 0 || isMarkingRead} onClick={markAllRead}>{isMarkingRead ? "Marking as read…" : "Mark all as read"}</Button>} />
        <Tabs defaultValue="All"><TabsList className="flex h-auto flex-wrap">{tabs.map((tab) => <TabsTrigger key={tab.key} value={tab.key}>{tab.label}</TabsTrigger>)}</TabsList>
            {tabs.map((tab) => {
                const items = tab.category ? notifications.filter((notification) => notification.category === tab.category) : notifications;
                return <TabsContent key={tab.key} value={tab.key} className="mt-5 space-y-3">{items.length === 0 ? <VendorCard><CardContent className="py-10 text-center text-sm text-muted-foreground">No {tab.label.toLowerCase()} notifications.</CardContent></VendorCard> : items.map((notification) => <NotificationRow key={notification.id} notification={notification} />)}</TabsContent>;
            })}
        </Tabs>
    </>;
}
