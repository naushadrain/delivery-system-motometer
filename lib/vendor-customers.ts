import "server-only";

import { notFound } from "next/navigation";
import prisma from "@/lib/dbconnect";
import { Prisma } from "@/lib/generated/prisma/client";
import { readParam } from "@/lib/vendor-filters";
export { requireVendorId as requireCustomerVendorId } from "@/lib/vendor-portal-session";

export const customerPageSizes = ["5", "10", "20", "50", "All"] as const;
export const customerStatusLabels = ["Active", "Inactive"] as const;

const customerSortColumns = {
    name: Prisma.sql`lower(customer.name)`,
    phone: Prisma.sql`customer.phone`,
    location: Prisma.sql`lower(customer.location)`,
    orders: Prisma.sql`customer."totalOrders"`,
    spent: Prisma.sql`customer."totalSpent"`,
    lastOrder: Prisma.sql`customer."lastOrder"`,
    status: Prisma.sql`customer.status`,
};

type CustomerSort = keyof typeof customerSortColumns;
type CustomerStatus = (typeof customerStatusLabels)[number];

export type CustomerFilters = {
    query: string;
    status: CustomerStatus | "All";
    pageSize: (typeof customerPageSizes)[number];
    page: number;
    sort: CustomerSort;
    direction: "asc" | "desc";
};

export function readCustomerFilters(params: Record<string, string | string[] | undefined>): CustomerFilters {
    const size = readParam(params.size);
    const sort = readParam(params.sort);
    const status = readParam(params.status);
    const page = Number(readParam(params.page));
    const sortColumn = Object.hasOwn(customerSortColumns, sort) ? sort as CustomerSort : "lastOrder";
    const direction = readParam(params.direction);

    return {
        query: readParam(params.q).slice(0, 200),
        status: status === "Active" || status === "Inactive" ? status : "All",
        pageSize: customerPageSizes.find((option) => option.toLowerCase() === size.toLowerCase()) ?? "10",
        page: Number.isSafeInteger(page) && page > 0 ? Math.min(page, 2_147_483_647) : 1,
        sort: sortColumn,
        direction: direction === "asc" || direction === "desc" ? direction : sortColumn === "lastOrder" ? "desc" : "asc",
    };
}

export type DirectoryCustomer = {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    location: string | null;
    totalOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalSpent: number;
    lastOrder: string;
    status: CustomerStatus;
};

export type CustomerDirectory = {
    customers: DirectoryCustomer[];
    total: number;
    active: number;
    repeat: number;
    newThisMonth: number;
    matching: number;
    page: number;
    pageCount: number;
    start: number;
};

export type CustomerOrder = {
    number: string;
    date: Date;
    total: number;
    status: string;
};

function customerDirectory(vendorId: string, customerId?: string) {
    const id = Prisma.sql`md5(vendor_id || ':' || customer_phone)`;
    return Prisma.sql`
        with orders as (
            select id, customer_phone, customer_name, customer_email,
                   delivery_address, requires_delivery, created_at, order_status, payment_status, total,
                   ${id} as customer_id
            from vendor_orders
            where vendor_id = ${vendorId} and status
            ${customerId === undefined ? Prisma.empty : Prisma.sql`and ${id} = ${customerId}`}
        ), contacts as (
            select distinct on (customer_phone) customer_id, customer_phone, customer_name, customer_email
            from orders order by customer_phone, created_at desc, id desc
        ), addresses as (
            select distinct on (customer_phone) customer_phone, delivery_address
            from orders where requires_delivery and nullif(btrim(delivery_address), '') is not null
            order by customer_phone, created_at desc, id desc
        ), totals as (
            select customer_phone,
                   count(*)::int as "totalOrders",
                   (count(*) filter (where order_status = 'DELIVERED' or (not requires_delivery and payment_status = 'PAID' and order_status <> 'CANCELLED')))::int as "completedOrders",
                   (count(*) filter (where order_status = 'CANCELLED'))::int as "cancelledOrders",
                   coalesce(sum(total) filter (where payment_status = 'PAID' and order_status <> 'CANCELLED'), 0) as "totalSpent",
                   min(created_at) as "firstOrder", max(created_at) as "lastOrder"
            from orders group by customer_phone
        ), directory as (
            select c.customer_id as id, c.customer_name as name, c.customer_phone as phone, c.customer_email as email,
                   a.delivery_address as location, t."totalOrders", t."completedOrders", t."cancelledOrders",
                   t."totalSpent", t."firstOrder", t."lastOrder",
                   case when t."totalOrders" > t."cancelledOrders" then 'Active' else 'Inactive' end as status
            from contacts c join totals t using (customer_phone)
            left join addresses a using (customer_phone)
        )
    `;
}

export async function getVendorCustomers(vendorId: string, filters: CustomerFilters) {
    const order = Prisma.sql`${customerSortColumns[filters.sort]} ${filters.direction === "asc" ? Prisma.sql`asc` : Prisma.sql`desc`} nulls last, customer.phone asc`;
    const limit = filters.pageSize === "All" ? null : Number(filters.pageSize);
    const [result] = await prisma.$queryRaw<CustomerDirectory[]>`
        ${customerDirectory(vendorId)},
        filtered as (
            select * from directory
            where (${filters.status} = 'All' or status = ${filters.status})
              and strpos(lower(concat_ws(' ', name, phone, email, location)), lower(${filters.query})) > 0
        ), summary as (
            select count(*)::int as total,
                   (count(*) filter (where status = 'Active'))::int as active,
                   (count(*) filter (where "totalOrders" > 1))::int as repeat,
                   (count(*) filter (where "firstOrder" >= date_trunc('month', now(), 'Asia/Kathmandu')))::int as "newThisMonth"
            from directory
        ), page_count as (
            select count(*)::int as matching,
                   greatest(1, coalesce(ceil(count(*)::numeric / ${limit}::int)::int, 1)) as "pageCount"
            from filtered
        ), paging as (
            select *, least(${filters.page}::int, "pageCount") as page,
                   (least(${filters.page}::int, "pageCount") - 1) * coalesce(${limit}::int, 0) as start
            from page_count
        )
        select summary.*, paging.*, coalesce((
            select json_agg(customer order by ${order}) from (
                select id, name, phone, email, location, "totalOrders", "completedOrders", "cancelledOrders",
                       "totalSpent", "lastOrder", status
                from filtered customer order by ${order}
                limit ${limit}::int offset paging.start
            ) customer
        ), '[]'::json) as customers
        from summary cross join paging
    `;
    return result;
}

export async function getVendorCustomer(vendorId: string, id: string) {
    if (!/^[a-f0-9]{32}$/.test(id)) notFound();

    const [customer] = await prisma.$queryRaw<(Omit<DirectoryCustomer, "lastOrder" | "totalSpent"> & { lastOrder: Date; totalSpent: number })[]>`
        ${customerDirectory(vendorId, id)}
        select id, name, phone, email, location, "totalOrders", "completedOrders", "cancelledOrders",
               "totalSpent"::float8, "lastOrder", status from directory
    `;
    if (!customer) notFound();

    const orders = await prisma.$queryRaw<CustomerOrder[]>`
        select order_number as number, created_at as date, total, order_status as status
        from vendor_orders
        where vendor_id = ${vendorId} and status and customer_phone = ${customer.phone}
        order by created_at desc, id desc
    `;
    return { customer: { ...customer, lastOrder: customer.lastOrder.toISOString() }, orders };
}
