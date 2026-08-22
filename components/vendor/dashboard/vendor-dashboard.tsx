import Link from "next/link";
import { Plus, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { vendorProfile } from "@/lib/vendor-data";
import { PageTitle } from "@/components/vendor/ui";
import { DashboardMetrics } from "./dashboard-metrics";
import { RecentOrdersCard } from "./recent-orders-card";
import { OrderOverviewCard } from "./order-overview-card";
import { ActiveDeliveriesCard } from "./active-deliveries-card";
import { SalesSummaryCard } from "./sales-summary-card";

/**
 * Vendor dashboard — composed from one component per panel, so this file reads
 * as the page's layout and each panel owns its own data and markup.
 */
export function VendorDashboard() {
    return (
        <>
            <PageTitle
                title={`Good morning, ${vendorProfile.businessName} 👋`}
                description="Manage your store, orders and deliveries from one place."
                action={
                    <div className="flex gap-2">
                        <Button render={<Link href="/vendor/products/create" />}>
                            <Plus />
                            Add Product
                        </Button>

                        <Button
                            variant="outline"
                            render={<Link href="/vendor/deliveries/create" />}
                        >
                            <Truck />
                            New Delivery
                        </Button>
                    </div>
                }
            />

            <DashboardMetrics />

            <div className="mt-6 grid gap-6 xl:grid-cols-3">
                <RecentOrdersCard />
                <OrderOverviewCard />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <ActiveDeliveriesCard />
                <SalesSummaryCard />
            </div>
        </>
    );
}
