import {
    Activity,
    Bike,
    CheckCircle2,
    Clock3,
    DollarSign,
    MapPin,
    Plus,
    ShoppingCart,
    Store,
    Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DeliveryOverview } from "@/components/dashboard/delivery-overview";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { ActiveDeliveries } from "@/components/dashboard/active-deliveries";
import { RiderAvailability } from "@/components/dashboard/rider-availability";
import { VendorOverview } from "@/components/dashboard/vendor-overview";
import { FleetOverview } from "@/components/dashboard/fleet-overview";
import { RevenueSummary } from "@/components/dashboard/revenue-summary";
import { DeliveryPerformance } from "@/components/dashboard/delivery-performance";
import { NotificationsPanel } from "@/components/dashboard/notifications-panel";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { DeliveryAreas } from "@/components/dashboard/delivery-areas";
import { revenueSummary } from "@/lib/mock-data";

const stats = [
    {
        title: "Total Vendors",
        value: "128",
        change: "+12.5%",
        description: "from last month",
        icon: Store,
        iconBg: "bg-blue-50 dark:bg-blue-500/10",
        iconColor: "text-primary",
    },
    {
        title: "Active Riders",
        value: "64",
        change: "+8.2%",
        description: "from yesterday",
        icon: Bike,
        iconBg: "bg-cyan-50 dark:bg-cyan-500/10",
        iconColor: "text-cyan-600 dark:text-brand-cyan",
    },
    {
        title: "Total Vehicles",
        value: "82",
        change: "+4",
        description: "this month",
        icon: Truck,
        iconBg: "bg-indigo-50 dark:bg-indigo-500/10",
        iconColor: "text-indigo-600 dark:text-indigo-400",
    },
    {
        title: "Today's Orders",
        value: "342",
        change: "+18.4%",
        description: "from yesterday",
        icon: ShoppingCart,
        iconBg: "bg-violet-50 dark:bg-violet-500/10",
        iconColor: "text-violet-600 dark:text-violet-400",
    },
    {
        title: "Pending Deliveries",
        value: "42",
        change: "-4.1%",
        changeTone: "negative" as const,
        description: "from yesterday",
        icon: Clock3,
        iconBg: "bg-amber-50 dark:bg-amber-500/10",
        iconColor: "text-amber-600 dark:text-amber-400",
    },
    {
        title: "On the Way",
        value: "56",
        change: "+6.7%",
        description: "from yesterday",
        icon: MapPin,
        iconBg: "bg-blue-50 dark:bg-blue-500/10",
        iconColor: "text-primary",
    },
    {
        title: "Completed Deliveries",
        value: "216",
        change: "+15.2%",
        description: "from yesterday",
        icon: CheckCircle2,
        iconBg: "bg-green-50 dark:bg-green-500/10",
        iconColor: "text-green-600 dark:text-green-400",
    },
    {
        title: "Today's Revenue",
        value: revenueSummary.today,
        change: "+9.3%",
        description: "from yesterday",
        icon: DollarSign,
        iconBg: "bg-emerald-50 dark:bg-emerald-500/10",
        iconColor: "text-emerald-600 dark:text-emerald-400",
    },
];

export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Super Admin"
                title="Good morning, Admin 👋"
                subtitle="Here's what's happening across your delivery network today."
                actions={
                    <>
                        <Button variant="outline" className="hidden sm:flex">
                            <Activity className="mr-2 h-4 w-4" />
                            Live Activity
                        </Button>

                        <Button className="bg-brand-blue hover:bg-brand-blue-hover">
                            <Plus className="mr-2 h-4 w-4" />
                            New Delivery
                        </Button>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </div>

            <DeliveryOverview />

            <div className="grid gap-6 xl:grid-cols-3">
                <RecentOrders />
                <RiderAvailability />
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <ActiveDeliveries />
                <div className="xl:col-span-2">
                    <RevenueSummary />
                </div>
            </div>

            <VendorOverview />
            <FleetOverview />

            <div className="grid gap-6 lg:grid-cols-2">
                <DeliveryPerformance />
                <NotificationsPanel />
            </div>

            <QuickActions />

            <div className="grid gap-6 xl:grid-cols-2">
                <RecentActivity />
                <DeliveryAreas />
            </div>
        </div>
    );
}
