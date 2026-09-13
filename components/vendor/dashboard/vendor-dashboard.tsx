import Link from "next/link";
import { Plus, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/vendor/ui";
import type { VendorDashboardData } from "@/lib/vendor-dashboard";
import { DashboardMetrics } from "./dashboard-metrics";
import { RecentOrdersCard } from "./recent-orders-card";
import { OrderOverviewCard } from "./order-overview-card";
import { ActiveDeliveriesCard } from "./active-deliveries-card";
import { SalesSummaryCard } from "./sales-summary-card";
import { LiveDashboardRefresh } from "./live-dashboard-refresh";

/** Server-rendered layout for one vendor's live dashboard. */
export function VendorDashboard({ data }: { data: VendorDashboardData }) {
    return (
        <>
            <LiveDashboardRefresh />
            <PageTitle
                title={`Good morning, ${data.businessName} 👋`}
                description="Manage your store, orders and deliveries from one place."
                action={
                    <div className="flex gap-2">
                        <Button render={<Link href="/vendor/products/create" />}><Plus />Add Product</Button>
                        <Button variant="outline" render={<Link href="/vendor/deliveries/create" />}><Truck />New Delivery</Button>
                    </div>
                }
            />
            <DashboardMetrics metrics={data.metrics} />
            <div className="mt-6 grid gap-6 xl:grid-cols-3">
                <RecentOrdersCard orders={data.recentOrders} />
                <OrderOverviewCard counts={data.orderStatusCounts} />
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <ActiveDeliveriesCard deliveries={data.activeDeliveries} />
                <SalesSummaryCard sales={data.sales} salesByDay={data.salesByDay} />
            </div>
        </>
    );
}
