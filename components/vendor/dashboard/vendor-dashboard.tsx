"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Plus, RefreshCw, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { VendorDashboardError, vendorDashboardQuery } from "@/lib/vendor-dashboard-query";
import { DashboardMetrics } from "./dashboard-metrics";
import { RecentOrdersCard } from "./recent-orders-card";
import { OrderOverviewCard } from "./order-overview-card";
import { ActiveDeliveriesCard } from "./active-deliveries-card";
import { SalesSummaryCard } from "./sales-summary-card";

function DashboardSkeleton() {
    return (
        <div role="status">
            <span className="sr-only">Loading dashboard data</span>
            <div aria-hidden="true" className="space-y-6">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="h-24 rounded-xl motion-reduce:animate-none" />)}
                </div>
                <div className="grid gap-6 xl:grid-cols-3">
                    <Skeleton className="h-64 rounded-xl motion-reduce:animate-none xl:col-span-2" />
                    <Skeleton className="h-64 rounded-xl motion-reduce:animate-none" />
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                    <Skeleton className="h-52 rounded-xl motion-reduce:animate-none" />
                    <Skeleton className="h-52 rounded-xl motion-reduce:animate-none" />
                </div>
            </div>
        </div>
    );
}

export function VendorDashboard({ vendorId, businessName }: { vendorId: string; businessName: string }) {
    const { data, error, isPending, isFetching, refetch } = useQuery(vendorDashboardQuery(vendorId));
    const sessionChanged = error instanceof VendorDashboardError && error.sessionChanged;

    return (
        <>
            <PageTitle title={businessName} description="Manage your store, orders and deliveries from one place." action={
                <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" disabled={isFetching || sessionChanged} onClick={() => void refetch()}>
                        <RefreshCw aria-hidden="true" className={isFetching ? "motion-safe:animate-spin" : undefined} />Refresh
                    </Button>
                    <Button render={<Link href="/vendor/products/create" />}><Plus />Add Product</Button>
                    <Button variant="outline" render={<Link href="/vendor/deliveries/create" />}><Truck />New Delivery</Button>
                </div>
            } />
            {sessionChanged ? (
                <div role="alert" className="rounded-xl border bg-card p-4">
                    <p className="mb-3 text-sm">Your vendor session has changed. Sign in again to view the dashboard.</p>
                    <Button render={<Link href="/login" />}>Sign In</Button>
                </div>
            ) : data ? (
                <>
                    {error && <p role="status" className="mb-4 text-sm text-muted-foreground">Could not refresh. Showing the last loaded data.</p>}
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
            ) : isPending || isFetching ? (
                <DashboardSkeleton />
            ) : (
                <p role="alert" className="rounded-xl border bg-card p-4 text-sm text-destructive">
                    Could not load dashboard data. Select Refresh to try again.
                </p>
            )}
        </>
    );
}
