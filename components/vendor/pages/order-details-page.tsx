import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr, getOrderById, vendorProfile } from "@/lib/vendor-data";
import {
    DataTable,
    DetailField,
    PageTitle,
    Timeline,
    VendorCard,
    VendorCardHeader,
    VendorStatus,
} from "@/components/vendor/ui";

const TIMELINE_STEPS = [
    "Order Created",
    "Order Confirmed",
    "Preparing",
    "Ready",
    "Rider Assigned",
    "Out for Delivery",
    "Delivered",
];

/** How far through `TIMELINE_STEPS` an order with the given status has got. */
function completedSteps(status: string): number {
    const reached: Record<string, number> = {
        Pending: 1,
        Processing: 3,
        Ready: 4,
        "Out for Delivery": 6,
        Delivered: 7,
        Cancelled: 1,
    };
    return reached[status] ?? 1;
}

export function OrderDetailsPage({ id }: { id: string }) {
    const order = getOrderById(id);

    return (
        <>
            <PageTitle
                title={order.id}
                description={`Order placed on ${order.date}`}
                action={
                    <div className="flex gap-2">
                        <Button>Confirm Order</Button>
                        <Button variant="outline">Mark Ready</Button>
                        <Button
                            variant="outline"
                            render={<Link href="/vendor/deliveries/create" />}
                        >
                            Create Delivery
                        </Button>
                    </div>
                }
            />

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <VendorCard>
                        <VendorCardHeader
                            title="Order Items"
                            subtitle={`${order.itemCount} products · ${order.quantity} units`}
                        />

                        <CardContent>
                            <DataTable
                                headers={["Product", "Price", "Quantity", "Total"]}
                            >
                                {order.items.map((item) => (
                                    <TableRow key={item.product}>
                                        <TableCell className="font-medium">
                                            {item.product}
                                        </TableCell>
                                        <TableCell className="tabular-nums">
                                            {formatNpr(item.price)}
                                        </TableCell>
                                        <TableCell className="tabular-nums">
                                            {item.quantity}
                                        </TableCell>
                                        <TableCell className="tabular-nums">
                                            {formatNpr(item.price * item.quantity)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </DataTable>
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Delivery Information" />

                        <CardContent className="grid gap-3 sm:grid-cols-2">
                            <DetailField label="Pickup:">
                                {vendorProfile.address}
                            </DetailField>
                            <DetailField label="Delivery address:">
                                {order.customerAddress}
                            </DetailField>
                            <DetailField label="Rider:">
                                {order.rider ?? "Not assigned"}
                            </DetailField>
                            <DetailField label="Status:">
                                <VendorStatus value={order.delivery} />
                            </DetailField>
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Order Timeline" />

                        <CardContent>
                            <Timeline
                                steps={TIMELINE_STEPS}
                                completed={completedSteps(order.status)}
                                completedLabel="Completed"
                                pendingLabel="Awaiting update"
                            />
                        </CardContent>
                    </VendorCard>
                </div>

                <div className="space-y-6">
                    <VendorCard>
                        <VendorCardHeader title="Customer" />

                        <CardContent className="space-y-2 text-sm">
                            <p className="font-semibold">{order.customer}</p>
                            <p>{order.customerPhone}</p>
                            <p>{order.customerEmail}</p>
                            <p className="text-muted-foreground">
                                {order.customerAddress}
                            </p>
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Order Summary" />

                        <CardContent className="space-y-3 text-sm tabular-nums">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>{formatNpr(order.subtotal)}</span>
                            </div>

                            <div className="flex justify-between">
                                <span>Delivery charge</span>
                                <span>{formatNpr(order.deliveryCharge)}</span>
                            </div>

                            <div className="flex justify-between">
                                <span>Discount</span>
                                <span>-{formatNpr(order.discount)}</span>
                            </div>

                            <div className="flex justify-between border-t pt-3 text-base font-bold">
                                <span>Grand total</span>
                                <span>{formatNpr(order.amount)}</span>
                            </div>

                            <div className="flex items-center justify-between border-t pt-3">
                                <span>Payment</span>
                                <VendorStatus value={order.payment} />
                            </div>
                        </CardContent>
                    </VendorCard>
                </div>
            </div>
        </>
    );
}
