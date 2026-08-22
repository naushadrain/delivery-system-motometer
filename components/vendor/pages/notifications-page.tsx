import { Bell, Package, Truck, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    vendorNotifications,
    type NotificationCategory,
    type VendorNotification,
} from "@/lib/vendor-data";
import { PageTitle, VendorCard } from "@/components/vendor/ui";

const TABS: { key: string; label: string; category?: NotificationCategory }[] = [
    { key: "All", label: "All" },
    { key: "Orders", label: "Orders", category: "Orders" },
    { key: "Deliveries", label: "Deliveries", category: "Deliveries" },
    { key: "Payments", label: "Payments", category: "Payments" },
    { key: "System", label: "System", category: "System" },
];

/** A recognisable icon per notification category. */
const CATEGORY_ICONS: Record<NotificationCategory, typeof Bell> = {
    Orders: Package,
    Deliveries: Truck,
    Payments: Wallet,
    System: Bell,
};

const unreadCount = vendorNotifications.filter((n) => !n.read).length;

function NotificationRow({ notification }: { notification: VendorNotification }) {
    const Icon = CATEGORY_ICONS[notification.category];

    return (
        <VendorCard
            className={
                notification.read ? undefined : "ring-2 ring-[#2A6CE7]/25"
            }
        >
            <CardContent className="flex gap-4 p-4">
                <div className="h-fit rounded-full bg-blue-50 p-2 text-[#2A6CE7] dark:bg-blue-500/15">
                    <Icon aria-hidden className="size-5" />
                </div>

                <div className="flex-1">
                    <div className="flex justify-between gap-4">
                        <p className="font-semibold">
                            {notification.title}
                            {!notification.read && (
                                <span
                                    aria-label="Unread"
                                    className="ml-2 inline-block size-2 align-middle rounded-full bg-[#2A6CE7]"
                                />
                            )}
                        </p>

                        <span className="shrink-0 text-xs text-muted-foreground">
                            {notification.time}
                        </span>
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {notification.description}
                    </p>

                    <Badge className="mt-2" variant="outline">
                        {notification.category}
                    </Badge>
                </div>
            </CardContent>
        </VendorCard>
    );
}

export function NotificationsPage() {
    return (
        <>
            <PageTitle
                title="Notifications"
                description={
                    unreadCount > 0
                        ? `${unreadCount} unread · orders, deliveries and store alerts.`
                        : "You're all caught up on orders and deliveries."
                }
                action={
                    <Button variant="outline" disabled={unreadCount === 0}>
                        Mark all as read
                    </Button>
                }
            />

            <Tabs defaultValue="All">
                <TabsList className="flex h-auto flex-wrap">
                    {TABS.map((tab) => (
                        <TabsTrigger key={tab.key} value={tab.key}>
                            {tab.label}
                        </TabsTrigger>
                    ))}
                </TabsList>

                {TABS.map((tab) => {
                    const items = tab.category
                        ? vendorNotifications.filter(
                              (n) => n.category === tab.category
                          )
                        : vendorNotifications;

                    return (
                        <TabsContent
                            key={tab.key}
                            value={tab.key}
                            className="mt-5 space-y-3"
                        >
                            {items.length === 0 ? (
                                <VendorCard>
                                    <CardContent className="py-10 text-center text-sm text-muted-foreground">
                                        No {tab.label.toLowerCase()} notifications.
                                    </CardContent>
                                </VendorCard>
                            ) : (
                                items.map((notification) => (
                                    <NotificationRow
                                        key={notification.id}
                                        notification={notification}
                                    />
                                ))
                            )}
                        </TabsContent>
                    );
                })}
            </Tabs>
        </>
    );
}
