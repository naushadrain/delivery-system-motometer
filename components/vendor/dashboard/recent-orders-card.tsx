import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr, vendorOrders } from "@/lib/vendor-data";
import {
    DataTable,
    EntityLink,
    VendorCard,
    VendorCardHeader,
    VendorStatus,
} from "@/components/vendor/ui";

const RECENT_ORDER_COUNT = 5;

/** The five newest customer orders, with a link through to the full list. */
export function RecentOrdersCard() {
    return (
        <VendorCard className="xl:col-span-2">
            <VendorCardHeader
                title="Recent Orders"
                subtitle="Latest orders from your customers"
                action={
                    <Button variant="outline" render={<Link href="/vendor/orders" />}>
                        View all
                    </Button>
                }
            />

            <CardContent>
                <DataTable headers={["Order", "Customer", "Amount", "Status"]}>
                    {vendorOrders.slice(0, RECENT_ORDER_COUNT).map((order) => (
                        <TableRow key={order.id}>
                            <TableCell>
                                <EntityLink href={`/vendor/orders/${order.id}`}>
                                    {order.id}
                                </EntityLink>
                            </TableCell>
                            <TableCell>{order.customer}</TableCell>
                            <TableCell>{formatNpr(order.amount)}</TableCell>
                            <TableCell>
                                <VendorStatus value={order.status} />
                            </TableCell>
                        </TableRow>
                    ))}
                </DataTable>
            </CardContent>
        </VendorCard>
    );
}
