import Link from "next/link";
import { Mail, MapPin, Phone, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { TableCell, TableRow } from "@/components/ui/table";
import type { CustomerOrder, DirectoryCustomer } from "@/lib/vendor-customers";
import { formatNpr } from "@/lib/vendor-data";
import { deliveryStatusLabels, formatDeliveryDate, type DeliveryOrderStatus } from "@/lib/vendor-delivery-data";
import {
    DataTable,
    EntityLink,
    MetricGrid,
    PageTitle,
    VendorCard,
    VendorCardHeader,
    VendorStatus,
    type MetricItem,
} from "@/components/vendor/ui";

export function CustomerDetailsPage({ customer, orders }: { customer: DirectoryCustomer; orders: CustomerOrder[] }) {
    const metrics: MetricItem[] = [
        { label: "Total Orders", value: customer.totalOrders, icon: ShoppingCart },
        { label: "Completed", value: customer.completedOrders, icon: ShoppingCart },
        { label: "Cancelled", value: customer.cancelledOrders, icon: ShoppingCart },
        {
            label: "Total Spent",
            value: formatNpr(customer.totalSpent),
            icon: ShoppingCart,
        },
    ];

    return (
        <>
            <PageTitle
                title={customer.name}
                description="Customer profile and order activity."
                action={<VendorStatus value={customer.status} />}
            />

            <div className="grid gap-6 lg:grid-cols-3">
                <VendorCard>
                    <VendorCardHeader title="Contact Information" />

                    <CardContent className="space-y-4 text-sm">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-blue text-sm font-bold text-white">
                            {customer.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")}
                        </div>

                        <p className="flex items-center gap-2">
                            <Phone aria-hidden className="size-4 text-primary" />
                            {customer.phone}
                        </p>

                        <p className="flex items-center gap-2 break-all">
                            <Mail aria-hidden className="size-4 shrink-0 text-primary" />
                            {customer.email ?? "No email saved"}
                        </p>

                        <p className="flex items-start gap-2">
                            <MapPin
                                aria-hidden
                                className="mt-0.5 size-4 shrink-0 text-primary"
                            />
                            {customer.location ?? "No delivery address saved"}
                        </p>

                        <p className="border-t pt-3 text-xs text-muted-foreground">
                            Last order {formatDeliveryDate(customer.lastOrder)}
                        </p>
                    </CardContent>
                </VendorCard>

                <div className="lg:col-span-2">
                    <MetricGrid items={metrics} className="mb-6" />

                    <VendorCard>
                        <VendorCardHeader
                            title="Order History"
                            subtitle={`${orders.length} orders from this customer`}
                        />

                        <CardContent>
                            <DataTable
                                headers={["Order ID", "Date", "Amount", "Status"]}
                                isEmpty={orders.length === 0}
                                emptyMessage="This customer has no orders yet."
                            >
                                {orders.map((order) => (
                                    <TableRow key={order.number}>
                                        <TableCell><EntityLink href={`/vendor/orders/${encodeURIComponent(order.number)}`}>{order.number}</EntityLink></TableCell>
                                        <TableCell>{formatDeliveryDate(order.date.toISOString())}</TableCell>
                                        <TableCell className="tabular-nums">
                                            {formatNpr(order.total)}
                                        </TableCell>
                                        <TableCell>
                                            <VendorStatus value={deliveryStatusLabels[order.status as DeliveryOrderStatus] ?? order.status} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </DataTable>
                        </CardContent>
                    </VendorCard>

                    <div className="mt-4">
                        <Button
                            variant="outline"
                            render={<Link href="/vendor/customers" />}
                        >
                            Back to customers
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
