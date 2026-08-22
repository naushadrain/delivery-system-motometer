-- =============================================================================
--  Reporting views
-- =============================================================================
--  Every number these produce is currently a literal in the UI:
--    vendorStats, orderStatusCounts, deliveryStatusCounts, salesByDay,
--    salesByMonth, ordersByDay, topProducts (lib/vendor-data.ts)
--    areaStats, revenueByDay, deliveryPerformance (lib/mock-data.ts)
--
--  Views rather than tables: the figures are always derived, never entered.
--  Cancelled orders are excluded from revenue throughout.
-- =============================================================================


-- One row per vendor: the tiles across the top of the vendor dashboard.
create or replace view vendor_stats as
select
    v.id                        as vendor_id,
    v.public_id                 as vendor_public_id,
    v.business_name,

    count(o.id) filter (
        where o.placed_at::date = current_date
    )                           as today_orders,
    count(o.id) filter (
        where o.order_state = 'pending'
    )                           as pending_orders,
    count(o.id)                 as total_orders,

    coalesce(sum(o.total) filter (
        where o.placed_at::date = current_date
          and o.order_state <> 'cancelled'
    ), 0)                       as today_sales,
    coalesce(sum(o.total) filter (
        where o.placed_at >= date_trunc('week', current_date)
          and o.order_state <> 'cancelled'
    ), 0)                       as week_sales,
    coalesce(sum(o.total) filter (
        where o.placed_at >= date_trunc('month', current_date)
          and o.order_state <> 'cancelled'
    ), 0)                       as month_sales,
    coalesce(sum(o.total) filter (
        where o.order_state <> 'cancelled'
    ), 0)                       as total_sales,

    coalesce(avg(o.total) filter (
        where o.order_state <> 'cancelled'
    ), 0)::numeric(12, 2)       as avg_order_value,

    -- Percentage of orders cancelled, guarded against divide-by-zero.
    case
        when count(o.id) = 0 then 0
        else round(
            100.0 * count(o.id) filter (where o.order_state = 'cancelled')
                  / count(o.id),
            1
        )
    end                         as cancellation_rate
from vendors v
left join orders o
       on o.vendor_id = v.id
      and o.status
where v.status
group by v.id, v.public_id, v.business_name;


-- Order counts per stage — the "Order Overview" card.
create or replace view vendor_order_state_counts as
select
    o.vendor_id,
    o.order_state,
    count(*) as order_count
from orders o
where o.status
group by o.vendor_id, o.order_state;


-- Delivery counts per stage — the metric row on the Deliveries page.
create or replace view vendor_delivery_state_counts as
select
    d.vendor_id,
    d.delivery_state,
    count(*) as delivery_count
from deliveries d
where d.status
group by d.vendor_id, d.delivery_state;


-- Daily sales for the last 30 days. Uses generate_series so days with no
-- orders come back as zero rather than being missing from the chart.
-- The series is aliased `series` (not `day`) so GROUP BY is unambiguous between
-- the input column and the output column of the same name.
create or replace view vendor_sales_by_day as
select
    v.id                          as vendor_id,
    series::date                  as day,
    to_char(series, 'Dy')         as label,
    coalesce(sum(o.total), 0)     as value,
    count(o.id)                   as order_count
from vendors v
cross join generate_series(
    current_date - interval '29 days',
    current_date,
    interval '1 day'
) as series
left join orders o
       on o.vendor_id = v.id
      and o.placed_at::date = series::date
      and o.order_state <> 'cancelled'
      and o.status
where v.status
group by v.id, series;


-- Monthly sales for the last 12 months.
create or replace view vendor_sales_by_month as
select
    v.id                              as vendor_id,
    date_trunc('month', series)::date as month,
    to_char(series, 'Mon')            as label,
    coalesce(sum(o.total), 0)         as value,
    count(o.id)                       as order_count
from vendors v
cross join generate_series(
    date_trunc('month', current_date) - interval '11 months',
    date_trunc('month', current_date),
    interval '1 month'
) as series
left join orders o
       on o.vendor_id = v.id
      and date_trunc('month', o.placed_at) = date_trunc('month', series)
      and o.order_state <> 'cancelled'
      and o.status
where v.status
group by v.id, series;


-- Best sellers per vendor — the "Top Products" table on Reports.
create or replace view vendor_top_products as
select
    o.vendor_id,
    p.id                              as product_id,
    p.public_id                       as product_public_id,
    coalesce(p.name, oi.product_name) as name,
    sum(oi.quantity)                  as units_sold,
    count(distinct oi.order_id)       as order_count,
    sum(oi.line_total)                as revenue
from order_items oi
join orders o   on o.id = oi.order_id and o.status
left join products p on p.id = oi.product_id
where oi.status
  and o.order_state <> 'cancelled'
group by o.vendor_id, p.id, p.public_id, coalesce(p.name, oi.product_name);


-- Platform activity per delivery zone — "Delivery Areas" on the admin dashboard.
create or replace view area_operations as
select
    a.id                                    as area_id,
    a.public_id                             as area_public_id,
    a.name                                  as area,
    count(distinct v.id)                    as vendors,
    count(distinct r.id)                    as riders,
    count(distinct d.id) filter (
        where d.delivery_state in ('assigned', 'pickup_confirmed', 'picked_up', 'on_the_way')
    )                                       as active_deliveries
from service_areas a
left join vendors    v on v.area_id = a.id and v.status
left join riders     r on r.area_id = a.id and r.status
left join deliveries d on d.destination_area_id = a.id and d.status
where a.status
group by a.id, a.public_id, a.name;


-- Per-rider throughput and rating — the Riders table and rider leaderboards.
--
-- Deliveries and reviews are aggregated in separate subqueries on purpose.
-- Joining both to `riders` in one query multiplies the rows together: a rider
-- with 8 deliveries and 3 reviews would produce 24 rows, inflating the delivery
-- count 3x and skewing the average score.
create or replace view rider_performance as
select
    r.id                             as rider_id,
    r.public_id                      as rider_public_id,
    r.full_name,
    r.availability,
    coalesce(d.total_deliveries, 0)     as total_deliveries,
    coalesce(d.completed_deliveries, 0) as completed_deliveries,
    coalesce(d.failed_deliveries, 0)    as failed_deliveries,
    d.avg_delivery_minutes,
    rv.avg_review_score,
    rv.review_count
from riders r
left join (
    select
        rider_id,
        count(*)                                          as total_deliveries,
        count(*) filter (where delivery_state = 'delivered') as completed_deliveries,
        count(*) filter (
            where delivery_state in ('cancelled', 'failed')
        )                                                 as failed_deliveries,
        -- Minutes from assignment to doorstep, completed jobs only.
        round(avg(
            extract(epoch from (delivered_at - assigned_at)) / 60
        ) filter (where delivered_at is not null and assigned_at is not null))
                                                          as avg_delivery_minutes
    from deliveries
    where status and rider_id is not null
    group by rider_id
) d on d.rider_id = r.id
left join (
    select
        rider_id,
        round(avg(score), 2) as avg_review_score,
        count(*)             as review_count
    from delivery_reviews
    where status and rider_id is not null
    group by rider_id
) rv on rv.rider_id = r.id
where r.status;


-- Platform-wide KPIs — the "Delivery Performance" panel on the admin dashboard.
create or replace view delivery_performance as
select
    count(*)                                          as total_deliveries,
    count(*) filter (where delivery_state = 'delivered')  as delivered,
    count(*) filter (where delivery_state = 'cancelled')  as cancelled,
    count(*) filter (where delivery_state = 'failed')     as failed,

    case when count(*) = 0 then 0 else round(
        100.0 * count(*) filter (where delivery_state = 'delivered') / count(*), 1
    ) end                                             as success_rate,
    case when count(*) = 0 then 0 else round(
        100.0 * count(*) filter (where delivery_state = 'cancelled') / count(*), 1
    ) end                                             as cancellation_rate,
    case when count(*) = 0 then 0 else round(
        100.0 * count(*) filter (where delivery_state = 'failed') / count(*), 1
    ) end                                             as failure_rate,

    round(avg(
        extract(epoch from (delivered_at - requested_at)) / 60
    ) filter (where delivered_at is not null))        as avg_delivery_minutes
from deliveries
where status;
