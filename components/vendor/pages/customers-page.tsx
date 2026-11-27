import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown, Search, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DirectoryTable, DirectoryTablePagination, DirectoryTablePanel, DirectoryTableToolbar } from "@/components/ui/directory-table";
import { Input } from "@/components/ui/input";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CustomerPageSize } from "@/components/vendor/customer-page-size";
import { customerPageSizes, customerStatusLabels, type CustomerDirectory, type CustomerFilters } from "@/lib/vendor-customers";
import { formatNpr } from "@/lib/vendor-data";
import { formatDeliveryDate } from "@/lib/vendor-delivery-data";
import { EntityLink, MetricGrid, NativeSelect, PageTitle, VendorStatus } from "@/components/vendor/ui";

const path = "/vendor/customers";
const columns = [
    { key: "name", title: "Customer" },
    { key: "phone", title: "Phone" },
    { key: "location", title: "Location" },
    { key: "orders", title: "Orders" },
    { key: "spent", title: "Total Spent" },
    { key: "lastOrder", title: "Last Order" },
    { key: "status", title: "Status" },
] as const;

function directoryHref(filters: CustomerFilters) {
    const params = new URLSearchParams({
        size: filters.pageSize,
        page: String(filters.page),
        sort: filters.sort,
        direction: filters.direction,
    });
    if (filters.query) params.set("q", filters.query);
    if (filters.status !== "All") params.set("status", filters.status);
    return `${path}?${params}`;
}

export function CustomersPage({ directory, filters }: { directory: CustomerDirectory; filters: CustomerFilters }) {
    const { customers, total, matching, page, pageCount, start } = directory;
    const hasFilters = Boolean(filters.query || filters.status !== "All");
    const metrics = [
        { label: "Total Customers", value: total, icon: Users },
        { label: "New This Month", value: directory.newThisMonth, icon: Users },
        { label: "Active Customers", value: directory.active, icon: Users },
        { label: "Repeat Customers", value: directory.repeat, icon: Users },
    ];

    return (
        <>
            <PageTitle title="Customers" description="View the customers who have ordered from your store." />
            <MetricGrid items={metrics} className="mb-6" />

            <DirectoryTablePanel aria-label="Customer directory">
                <form method="get" action={path} key={`${filters.query}:${filters.status}:${filters.pageSize}`}>
                    <input type="hidden" name="sort" value={filters.sort} />
                    <input type="hidden" name="direction" value={filters.direction} />
                    <DirectoryTableToolbar
                        controls={
                            <>
                                <CustomerPageSize size={filters.pageSize} sizes={customerPageSizes} />
                                <NativeSelect aria-label="Filter by status" name="status" defaultValue={filters.status} options={["All", ...customerStatusLabels]} />
                                <Button size="sm" type="submit" variant="outline">Filter</Button>
                                {hasFilters && (
                                    <Button size="sm" variant="ghost" render={<Link href={directoryHref({ ...filters, query: "", status: "All", page: 1 })} />}>
                                        Clear filters
                                    </Button>
                                )}
                            </>
                        }
                        search={
                            <>
                                <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input aria-label="Search customers" type="search" name="q" className="pl-9" maxLength={200}
                                    defaultValue={filters.query} placeholder="Search by name, phone, email or location" />
                            </>
                        }
                    />
                </form>

                <DirectoryTable aria-label="Vendor customers">
                    <TableHeader>
                        <TableRow>
                            <TableHead scope="col" className="w-12 text-right"><span aria-hidden="true">#</span><span className="sr-only">Row number</span></TableHead>
                            {columns.map(({ key, title }) => {
                                const active = filters.sort === key;
                                const direction = active && filters.direction === "asc" ? "desc" : "asc";
                                const Icon = active ? filters.direction === "asc" ? ArrowUp : ArrowDown : ArrowUpDown;
                                return (
                                    <TableHead key={key} scope="col" aria-sort={active ? filters.direction === "asc" ? "ascending" : "descending" : undefined}>
                                        <Button size="sm" variant="ghost" className="-ml-2"
                                            aria-label={`Sort by ${title} ${direction === "asc" ? "ascending" : "descending"}`}
                                            render={<Link href={directoryHref({ ...filters, sort: key, direction, page: 1 })} prefetch={false} scroll={false} />}>
                                            {title}
                                            <Icon aria-hidden="true" className={active ? "text-primary" : "opacity-60"} />
                                        </Button>
                                    </TableHead>
                                );
                            })}
                            <TableHead scope="col">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {!customers.length ? (
                            <TableRow>
                                <TableCell colSpan={columns.length + 2} className="py-10 text-center text-sm text-muted-foreground">
                                    {total ? "No customers match these filters." : "Customers will appear here after you create an order."}
                                </TableCell>
                            </TableRow>
                        ) : customers.map((customer, index) => {
                            const href = `${path}/${customer.id}`;
                            return (
                                <TableRow key={customer.id}>
                                    <TableCell className="text-right tabular-nums text-muted-foreground">{start + index + 1}</TableCell>
                                    <TableCell>
                                        <EntityLink href={href}>{customer.name}</EntityLink>
                                        {customer.email && <span className="block text-xs text-muted-foreground">{customer.email}</span>}
                                    </TableCell>
                                    <TableCell className="tabular-nums">{customer.phone}</TableCell>
                                    <TableCell className="min-w-44 max-w-72 whitespace-normal">{customer.location ?? "—"}</TableCell>
                                    <TableCell className="tabular-nums">{customer.totalOrders}</TableCell>
                                    <TableCell className="tabular-nums">{formatNpr(customer.totalSpent)}</TableCell>
                                    <TableCell>{formatDeliveryDate(customer.lastOrder)}</TableCell>
                                    <TableCell><VendorStatus value={customer.status} /></TableCell>
                                    <TableCell><Button size="sm" variant="ghost" render={<Link href={href} />}>View</Button></TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </DirectoryTable>

                <DirectoryTablePagination label="Customer table pagination" page={page} pageCount={pageCount}
                    getPageHref={(target) => directoryHref({ ...filters, page: target })}>
                    {matching ? `Showing ${start + 1}–${start + customers.length} of ${matching} customers` : "0 customers"}
                    {hasFilters && ` (${total} total)`}
                </DirectoryTablePagination>
            </DirectoryTablePanel>
        </>
    );
}
