import "server-only";

import prisma from "@/lib/dbconnect";
import { readParam } from "@/lib/vendor-filters";

export const reportPeriods = {
    daily: { label: "Daily", range: "day", bucket: "hour", format: "HH24:MI" },
    weekly: { label: "Weekly", range: "week", bucket: "day", format: "Dy DD" },
    monthly: { label: "Monthly", range: "month", bucket: "day", format: "DD" },
    yearly: { label: "Yearly", range: "year", bucket: "month", format: "Mon" },
} as const;

type ReportPeriod = keyof typeof reportPeriods;

export function readReportFilters(params: Record<string, string | string[] | undefined>) {
    const value = readParam(params.period);
    const period = Object.hasOwn(reportPeriods, value) ? value as ReportPeriod : "monthly";
    const date = readParam(params.date);
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date) && !date.startsWith("0000") ? new Date(`${date}T00:00:00Z`) : null;
    const selectedDate = parsed && Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date ? date : null;
    return { period, selectedDate };
}

export type VendorReport = {
    selectedDate: string;
    from: string;
    through: string;
    orders: number;
    paidOrders: number;
    revenue: number;
    orderValue: number;
    customers: number;
    completed: number;
    cancelled: number;
    deliveries: number;
    delivered: number;
    buckets: { label: string; orders: number; revenue: number }[];
    products: { id: string; name: string; units: number; orders: number; revenue: number }[];
    breakdown: { group: string; label: string; orders: number; revenue: number }[];
};

export async function getVendorReport(vendorId: string, { period, selectedDate }: ReturnType<typeof readReportFilters>) {
    const { range, bucket, format } = reportPeriods[period];
    const [report] = await prisma.$queryRaw<VendorReport[]>`
        with anchor as (
            select coalesce(${selectedDate}::date, (now() at time zone 'Asia/Kathmandu')::date) as selected
        ), period_start as (
            select selected, date_trunc(${range}::text, selected::timestamp) as start_at from anchor
        ), bounds as (
            select *, start_at + ('1 ' || ${range}::text)::interval as end_at from period_start
        ), scoped as (
            select o.*, o.created_at at time zone 'Asia/Kathmandu' as local_created_at,
                   o.order_status <> 'CANCELLED' as valid,
                   (o.order_status <> 'CANCELLED' and o.payment_status = 'PAID') as paid
            from vendor_orders o cross join bounds b
            where o.vendor_id = ${vendorId} and o.status
              and o.created_at >= b.start_at at time zone 'Asia/Kathmandu'
              and o.created_at < b.end_at at time zone 'Asia/Kathmandu'
        ), summary as (
            select count(*)::int as orders,
                   (count(*) filter (where paid))::int as "paidOrders",
                   coalesce(sum(total) filter (where paid), 0)::float8 as revenue,
                   coalesce(avg(total) filter (where valid), 0)::float8 as "orderValue",
                   count(distinct customer_phone)::int as customers,
                   (count(*) filter (where order_status = 'DELIVERED' or (not requires_delivery and paid)))::int as completed,
                   (count(*) filter (where not valid))::int as cancelled,
                   (count(*) filter (where requires_delivery))::int as deliveries,
                   (count(*) filter (where requires_delivery and order_status = 'DELIVERED'))::int as delivered
            from scoped
        ), time_totals as (
            select date_trunc(${bucket}::text, local_created_at) as bucket_at, count(*)::int as orders,
                   coalesce(sum(total) filter (where paid), 0) as revenue
            from scoped group by 1
        ), buckets as (
            select to_char(series.bucket_at, ${format}) as label,
                   coalesce(t.orders, 0) as orders, coalesce(t.revenue, 0) as revenue,
                   series.bucket_at
            from bounds b
            cross join lateral generate_series(b.start_at, b.end_at - ('1 ' || ${bucket}::text)::interval, ('1 ' || ${bucket}::text)::interval) series(bucket_at)
            left join time_totals t using (bucket_at)
        ), products as (
            select i.product_reference as id,
                   (array_agg(i.product_name order by o.created_at desc, i.id desc))[1] as name,
                   sum(i.quantity) as units, count(distinct i.order_id) as orders, sum(i.line_total) as revenue
            from vendor_order_items i join scoped o on o.id = i.order_id
            where i.status and o.paid
            group by i.product_reference
        ), breakdown as (
            select entry."group", entry.label, count(*)::int as orders,
                   coalesce(sum(o.total) filter (where o.paid), 0) as revenue
            from scoped o cross join lateral (values
                ('Order status', o.order_status),
                ('Payment status', o.payment_status),
                ('Payment method', o.payment_method),
                ('Fulfillment', case when o.requires_delivery then 'Delivery' else 'Store pickup' end)
            ) entry("group", label)
            group by entry."group", entry.label
        )
        select to_char(b.selected, 'YYYY-MM-DD') as "selectedDate", to_char(b.start_at, 'YYYY-MM-DD') as "from",
               to_char(b.end_at - interval '1 day', 'YYYY-MM-DD') as through, summary.*,
               (select json_agg(json_build_object('label', label, 'orders', orders, 'revenue', revenue) order by bucket_at) from buckets) as buckets,
               coalesce((select json_agg(products order by revenue desc, name, id) from products), '[]'::json) as products,
               coalesce((select json_agg(breakdown order by "group", orders desc, label) from breakdown), '[]'::json) as breakdown
        from bounds b cross join summary
    `;
    return report;
}
