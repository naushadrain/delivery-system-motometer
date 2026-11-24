import Link from "next/link";
import { Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr, vendorCustomers, vendorStats } from "@/lib/vendor-data";
import {
    ALL_STATUSES,
    matchesQuery,
    matchesStatus,
    statusOptions,
} from "@/lib/vendor-filters";
import {
    DataTableCard,
    EntityLink,
    ListFilters,
    MetricGrid,
    PageTitle,
    ResultCount,
    VendorStatus,
    type MetricItem,
} from "@/components/vendor/ui";

const METRICS: MetricItem[] = [
    { label: "Total Customers", value: vendorStats.totalCustomers, icon: Users },
    {
        label: "New This Month",
        value: vendorStats.newCustomersThisMonth,
        icon: Users,
    },
    { label: "Active Customers", value: vendorStats.activeCustomers, icon: Users },
    { label: "Repeat Customers", value: vendorStats.repeatCustomers, icon: Users },
];

const COLUMNS = [
    "Customer",
    "Phone",
    "Location",
    "Orders",
    "Total Spent",
    "Last Order",
    "Status",
    "Action",
];

const STATUSES = statusOptions(vendorCustomers, (customer) => customer.status);

export function CustomersPage({
    query = "",
    status = ALL_STATUSES,
}: {
    query?: string;
    status?: string;
}) {
    const customers = vendorCustomers.filter(
        (customer) =>
            matchesStatus(status, customer.status) &&
            matchesQuery(
                query,
                customer.name,
                customer.phone,
                customer.email,
                customer.location
            )
    );

    return (
        <>
            <PageTitle
                title="Customers"
                description="Understand and manage people who shop at Kathmandu Mart."
            />

            <MetricGrid items={METRICS} className="mb-6" />

            <DataTableCard
                toolbar={
                    <ListFilters
                        action="/vendor/customers"
                        query={query}
                        status={status}
                        statuses={STATUSES}
                        searchPlaceholder="Search by name, phone, email or area..."
                    >
                        <ResultCount
                            shown={customers.length}
                            total={vendorCustomers.length}
                            noun="customers"
                        />
                    </ListFilters>
                }
                headers={COLUMNS}
                isEmpty={customers.length === 0}
                emptyMessage="No customers match these filters."
            >
                {customers.map((customer) => (
                    <TableRow key={customer.id}>
                        <TableCell>
                            <EntityLink href={`/vendor/customers/${customer.id}`}>
                                {customer.name}
                            </EntityLink>
                            <span className="block text-xs text-muted-foreground">
                                {customer.email}
                            </span>
                        </TableCell>
                        <TableCell>{customer.phone}</TableCell>
                        <TableCell>{customer.location}</TableCell>
                        <TableCell className="tabular-nums">
                            {customer.totalOrders}
                        </TableCell>
                        <TableCell className="tabular-nums">
                            {formatNpr(customer.totalSpent)}
                        </TableCell>
                        <TableCell>{customer.lastOrder}</TableCell>
                        <TableCell>
                            <VendorStatus value={customer.status} />
                        </TableCell>
                        <TableCell>
                            <Button
                                size="sm"
                                variant="ghost"
                                render={
                                    <Link href={`/vendor/customers/${customer.id}`} />
                                }
                            >
                                View
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </DataTableCard>
        </>
    );
}
