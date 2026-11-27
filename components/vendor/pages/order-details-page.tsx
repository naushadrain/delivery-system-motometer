import Link from "next/link";
import { advanceVendorOrder } from "@/app/(vendor)/vendor/order-actions";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr } from "@/lib/vendor-data";
import { deliveryStatusLabels, deliveryVehicleLabel, formatDeliveryDate } from "@/lib/vendor-delivery-data";
import type { getVendorOrder } from "@/lib/vendor-order-details";
import { DataTable, DetailField, PageTitle, VendorCard, VendorCardHeader, VendorStatus } from "@/components/vendor/ui";

export function OrderDetailsPage({ order }: { order: NonNullable<Awaited<ReturnType<typeof getVendorOrder>>> }) {
    const canRequestDelivery = !order.delivery && order.payment === "PENDING" && ["PENDING", "PROCESSING", "READY"].includes(order.status);
    const nextStatus = order.status === "PENDING" ? "PROCESSING" : order.status === "PROCESSING" ? "READY" : null;

    return (
        <>
            <PageTitle title={order.number} description={`Order placed on ${formatDeliveryDate(order.date.toISOString())}`} action={
                <div className="flex flex-wrap gap-2">
                    {nextStatus && <form action={advanceVendorOrder.bind(null, order.id, nextStatus)}>
                        <Button type="submit">{nextStatus === "READY" ? "Mark Ready" : "Confirm Order"}</Button>
                    </form>}
                    {order.delivery && <Button variant="outline" render={<Link href={`/vendor/deliveries/${encodeURIComponent(order.number)}`} />}>View Delivery</Button>}
                    {canRequestDelivery && <Button variant="outline" render={<Link href={`/vendor/deliveries/create?order=${encodeURIComponent(order.id)}`} />}>Request Delivery</Button>}
                    <Button variant="ghost" render={<Link href="/vendor/orders" />}>Back to Orders</Button>
                </div>
            } />
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <VendorCard>
                        <VendorCardHeader title="Order Items" />
                        <CardContent>
                            <DataTable headers={["Product", "Price", "Quantity", "Discount", "Total"]}
                                isEmpty={!order.items.length} emptyMessage="No items are recorded for this order.">
                                {order.items.map((item) => (
                                    <TableRow key={item.id}>
                                        <TableCell><span className="font-medium">{item.name}</span>{item.sku && <span className="block text-xs text-muted-foreground">{item.sku}</span>}</TableCell>
                                        <TableCell className="tabular-nums">{formatNpr(item.price)}</TableCell>
                                        <TableCell className="tabular-nums">{item.quantity}</TableCell>
                                        <TableCell className="tabular-nums">{formatNpr(item.discount)}</TableCell>
                                        <TableCell className="tabular-nums">{formatNpr(item.total)}</TableCell>
                                    </TableRow>
                                ))}
                            </DataTable>
                        </CardContent>
                    </VendorCard>
                    <VendorCard>
                        <VendorCardHeader title={order.delivery ? "Delivery Information" : "Store Pickup"} />
                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <DetailField label="Pickup">{order.pickup}</DetailField>
                            <DetailField label="Order Status"><VendorStatus value={deliveryStatusLabels[order.status]} /></DetailField>
                            {order.delivery && <>
                                <DetailField label="Destination">{order.destination ?? "No address recorded"}</DetailField>
                                <DetailField label="Vehicle">{deliveryVehicleLabel(order.vehicle)}</DetailField>
                            </>}
                            {order.notes && <DetailField label="Instructions" className="sm:col-span-2">{order.notes}</DetailField>}
                        </CardContent>
                    </VendorCard>
                </div>
                <div className="space-y-6">
                    <VendorCard>
                        <VendorCardHeader title="Customer" />
                        <CardContent className="space-y-2 text-sm">
                            <p className="font-semibold">{order.name}</p>
                            <p>{order.phone}</p>
                            {order.email && <p className="break-all">{order.email}</p>}
                        </CardContent>
                    </VendorCard>
                    <VendorCard>
                        <VendorCardHeader title="Order Summary" />
                        <CardContent className="space-y-3 text-sm tabular-nums">
                            <div className="flex justify-between"><span>Subtotal</span><span>{formatNpr(order.subtotal)}</span></div>
                            <div className="flex justify-between"><span>Delivery charge</span><span>{formatNpr(order.fee)}</span></div>
                            <div className="flex justify-between"><span>Order discount</span><span>{formatNpr(order.discount)}</span></div>
                            <div className="flex justify-between border-t pt-3 font-bold"><span>Grand total</span><span>{formatNpr(order.total)}</span></div>
                            <div className="flex items-center justify-between border-t pt-3"><span>Payment</span><VendorStatus value={order.payment === "PAID" ? "Paid" : "Pending"} /></div>
                        </CardContent>
                    </VendorCard>
                </div>
            </div>
        </>
    );
}
