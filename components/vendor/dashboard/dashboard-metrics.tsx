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

import { formatNpr } from "@/lib/vendor-data";
import { MetricGrid, type MetricItem } from "@/components/vendor/ui";

/** The eight headline numbers at the top of the vendor dashboard. */
export function DashboardMetrics({ metrics }: { metrics: { todayOrders: number; pendingOrders: number; activeDeliveries: number; todaySales: number; monthSales: number; totalProducts: number; totalCustomers: number; completedDeliveries: number } }) {
    const items: MetricItem[] = [
        { label: "Today's Orders", value: metrics.todayOrders, icon: ShoppingCart },
        { label: "Pending Orders", value: metrics.pendingOrders, icon: Clock3 },
        { label: "Active Deliveries", value: metrics.activeDeliveries, icon: Truck },
        { label: "Today's Sales", value: formatNpr(metrics.todaySales), icon: CheckCircle2 },
        { label: "This Month's Sales", value: formatNpr(metrics.monthSales), icon: Package },
        { label: "Total Products", value: metrics.totalProducts, icon: Box },
        { label: "Total Customers", value: metrics.totalCustomers, icon: Users },
        { label: "Completed Deliveries", value: metrics.completedDeliveries, icon: MapPin },
    ];
    return <MetricGrid items={items} columns="sm:grid-cols-2 xl:grid-cols-4" />;
}
