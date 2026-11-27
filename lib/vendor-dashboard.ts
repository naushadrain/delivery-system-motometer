import "server-only";

import prisma from "@/lib/dbconnect";

export type DashboardOrder = {
    id: string;
    customer: string;
    total: number;
    status: string;
    createdAt: string;
};

export type DashboardDelivery = {
    orderNumber: string;
    customer: string;
    pickup: string;
    destination: string | null;
    vehicle: string | null;
    status: string;
};

export type VendorDashboardData = {
    businessName: string;
    metrics: {
        todayOrders: number;
        pendingOrders: number;
        activeDeliveries: number;
        todaySales: number;
        monthSales: number;
        totalProducts: number;
        totalCustomers: number;
        completedDeliveries: number;
    };
    sales: { today: number; week: number; month: number; total: number };
    salesByDay: { label: string; value: number }[];
    recentOrders: DashboardOrder[];
    orderStatusCounts: Record<"PENDING" | "PROCESSING" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED", number>;
    activeDeliveries: DashboardDelivery[];
};

type SummaryRow = {
    today_orders: number;
    pending_orders: number;
    active_deliveries: number;
    today_sales: number;
    week_sales: number;
    month_sales: number;
    total_sales: number;
    total_customers: number;
    completed_deliveries: number;
    pending: number;
    processing: number;
    ready: number;
    out_for_delivery: number;
    delivered: number;
    cancelled: number;
};

/**
 * Returns a single vendor's live dashboard projection. This stays server-only
 * so database credentials and cross-vendor records never reach the browser.
 */
function loadVendorDashboard(vendorId: string) {
    const [summaryRows, productCount, dailySales, recentOrders, activeDeliveries] = [
        prisma.$queryRaw<SummaryRow[]>`
            select
                count(*) filter (where o.created_at >= date_trunc('day', now(), 'Asia/Kathmandu'))::int as today_orders,
                count(*) filter (where o.order_status = 'PENDING')::int as pending_orders,
                count(*) filter (where o.requires_delivery and o.order_status in ('READY', 'OUT_FOR_DELIVERY'))::int as active_deliveries,
                coalesce(sum(o.total) filter (where o.created_at >= date_trunc('day', now(), 'Asia/Kathmandu') and o.order_status <> 'CANCELLED'), 0)::float8 as today_sales,
                coalesce(sum(o.total) filter (where o.created_at >= date_trunc('day', now(), 'Asia/Kathmandu') - interval '6 days' and o.order_status <> 'CANCELLED'), 0)::float8 as week_sales,
                coalesce(sum(o.total) filter (where o.created_at >= date_trunc('month', now(), 'Asia/Kathmandu') and o.order_status <> 'CANCELLED'), 0)::float8 as month_sales,
                coalesce(sum(o.total) filter (where o.order_status <> 'CANCELLED'), 0)::float8 as total_sales,
                count(distinct o.customer_phone)::int as total_customers,
                count(*) filter (where o.requires_delivery and o.order_status = 'DELIVERED')::int as completed_deliveries,
                count(*) filter (where o.order_status = 'PENDING')::int as pending,
                count(*) filter (where o.order_status = 'PROCESSING')::int as processing,
                count(*) filter (where o.order_status = 'READY')::int as ready,
                count(*) filter (where o.order_status = 'OUT_FOR_DELIVERY')::int as out_for_delivery,
                count(*) filter (where o.order_status = 'DELIVERED')::int as delivered,
                count(*) filter (where o.order_status = 'CANCELLED')::int as cancelled
            from vendor_orders o
            where o.vendor_id = ${vendorId} and o.status
        `,
        prisma.product.count({ where: { vendorId } }),
        prisma.$queryRaw<{ label: string; value: number }[]>`
            select to_char(day at time zone 'Asia/Kathmandu', 'Dy') as label,
                   coalesce(sum(o.total) filter (where o.order_status <> 'CANCELLED'), 0)::float8 as value
            from generate_series(
                date_trunc('day', now(), 'Asia/Kathmandu') - interval '6 days',
                date_trunc('day', now(), 'Asia/Kathmandu'),
                interval '1 day'
            ) as day
            left join vendor_orders o on o.vendor_id = ${vendorId}
                and o.status and o.created_at >= day and o.created_at < day + interval '1 day'
            group by day
            order by day
        `,
        prisma.$queryRaw<{ id: string; customer: string; total: number; status: string; created_at: Date }[]>`
            select o.order_number as id, o.customer_name as customer, o.total, o.order_status as status, o.created_at
            from vendor_orders o
            where o.vendor_id = ${vendorId} and o.status
            order by o.created_at desc
            limit 5
        `,
        prisma.$queryRaw<{ order_number: string; customer: string; pickup: string; destination: string | null; vehicle: string | null; status: string }[]>`
            select o.order_number, o.customer_name as customer, o.pickup_address as pickup,
                   o.delivery_address as destination, o.vehicle_type as vehicle, o.order_status as status
            from vendor_orders o
            where o.vendor_id = ${vendorId} and o.status and o.requires_delivery
              and o.order_status in ('READY', 'OUT_FOR_DELIVERY')
            order by o.created_at desc
            limit 3
        `,
    ] as const;
    const summary = summaryRows.then(([row]) => row);
    return {
        metrics: Promise.all([summary, productCount]).then(([summary, productCount]) => ({
            todayOrders: summary.today_orders,
            pendingOrders: summary.pending_orders,
            activeDeliveries: summary.active_deliveries,
            todaySales: summary.today_sales,
            monthSales: summary.month_sales,
            totalProducts: productCount,
            totalCustomers: summary.total_customers,
            completedDeliveries: summary.completed_deliveries,
        })),
        sales: summary.then((summary) => ({ today: summary.today_sales, week: summary.week_sales, month: summary.month_sales, total: summary.total_sales })),
        salesByDay: dailySales.then((rows) => rows.map((sale) => ({ ...sale, label: sale.label.trim() }))),
        recentOrders: recentOrders.then((rows) => rows.map((order) => ({ ...order, createdAt: order.created_at.toISOString() }))),
        orderStatusCounts: summary.then((summary) => ({
            PENDING: summary.pending,
            PROCESSING: summary.processing,
            READY: summary.ready,
            OUT_FOR_DELIVERY: summary.out_for_delivery,
            DELIVERED: summary.delivered,
            CANCELLED: summary.cancelled,
        })),
        activeDeliveries: activeDeliveries.then((rows) => rows.map((delivery) => ({
            orderNumber: delivery.order_number,
            customer: delivery.customer,
            pickup: delivery.pickup,
            destination: delivery.destination,
            vehicle: delivery.vehicle,
            status: delivery.status,
        }))),
    };
}

export async function getVendorDashboard(vendorId: string, businessName: string): Promise<VendorDashboardData> {
    const data = loadVendorDashboard(vendorId);
    const [metrics, sales, salesByDay, recentOrders, orderStatusCounts, activeDeliveries] = await Promise.all([
        data.metrics, data.sales, data.salesByDay, data.recentOrders, data.orderStatusCounts, data.activeDeliveries,
    ]);
    return { businessName, metrics, sales, salesByDay, recentOrders, orderStatusCounts, activeDeliveries };
}
