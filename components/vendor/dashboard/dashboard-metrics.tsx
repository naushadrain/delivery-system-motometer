import {
    Box,
    CheckCircle2,
    Clock3,
    MapPin,
    Package,
    ShoppingCart,
    Truck,
    Users,
} from "lucide-react";

import { formatNpr, vendorStats } from "@/lib/vendor-data";
import { MetricGrid, type MetricItem } from "@/components/vendor/ui";

const METRICS: MetricItem[] = [
    { label: "Today's Orders", value: vendorStats.todayOrders, icon: ShoppingCart },
    { label: "Pending Orders", value: vendorStats.pendingOrders, icon: Clock3 },
    { label: "Active Deliveries", value: vendorStats.activeDeliveries, icon: Truck },
    { label: "Today's Sales", value: formatNpr(vendorStats.todaySales), icon: CheckCircle2 },
    { label: "This Month's Sales", value: formatNpr(vendorStats.monthSales), icon: Package },
    { label: "Total Products", value: vendorStats.totalProducts, icon: Box },
    { label: "Total Customers", value: vendorStats.totalCustomers, icon: Users },
    { label: "Completed Deliveries", value: vendorStats.completedDeliveries, icon: MapPin },
];

/** The eight headline numbers at the top of the vendor dashboard. */
export function DashboardMetrics() {
    return <MetricGrid items={METRICS} columns="sm:grid-cols-2 xl:grid-cols-4" />;
}
