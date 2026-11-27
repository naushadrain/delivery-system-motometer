"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestVendorDelivery } from "@/app/(vendor)/vendor/order-actions";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatNpr } from "@/lib/vendor-data";
import { vendorDeliveryFee } from "@/lib/vendor-delivery-data";
import { FormField, NativeSelect, PageTitle, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

export function DeliveryCreatePage({ orders, initialOrder, defaultVehicle, instructions }: {
    orders: { id: string; number: string; name: string; pickup: string }[];
    initialOrder: string;
    defaultVehicle: string;
    instructions: string;
}) {
    const [error, action, pending] = useActionState(requestVendorDelivery, "");
    const [orderId, setOrderId] = useState(initialOrder);
    const [vehicle, setVehicle] = useState<keyof typeof vendorDeliveryFee>(defaultVehicle === "VAN" ? "VAN" : "BIKE");
    const [pickupOverride, setPickupOverride] = useState<string>();
    const [destination, setDestination] = useState("");
    const [notes, setNotes] = useState(instructions);
    const order = orders.find(({ id }) => id === orderId);
    return (
        <>
            <PageTitle title="Request Delivery" description="Add delivery to an unpaid store pickup order."
                action={<Button variant="outline" render={<Link href="/vendor/deliveries" />}>Back to Deliveries</Button>} />
            <VendorCard className="max-w-4xl">
                <VendorCardHeader title="Delivery details" />
                <CardContent>
                    {!orders.length ? (
                        <div className="space-y-3">
                            <p className="text-sm text-muted-foreground">No saved orders are eligible. You can request delivery when creating a new order.</p>
                            <Button render={<Link href="/vendor/orders/create" />}>Create Order</Button>
                        </div>
                    ) : <form action={action} className="space-y-5">
                        <FormField label="Order" htmlFor="delivery-order">
                            <NativeSelect id="delivery-order" name="id" required value={orderId} onChange={(event) => {
                                setOrderId(event.target.value);
                                setPickupOverride(undefined);
                            }} className="mt-2 w-full">
                                <option value="">Select an order</option>
                                {orders.map(({ id, number, name }) => <option key={id} value={id}>{number} · {name}</option>)}
                            </NativeSelect>
                        </FormField>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField label="Pickup Address" htmlFor="delivery-pickup">
                                <Input id="delivery-pickup" name="pickup" required minLength={3} maxLength={500} className="mt-2"
                                    value={pickupOverride ?? order?.pickup ?? ""} onChange={(event) => setPickupOverride(event.target.value)} />
                            </FormField>
                            <FormField label="Delivery Address" htmlFor="delivery-destination">
                                <Input id="delivery-destination" name="destination" required minLength={3} maxLength={500} className="mt-2"
                                    value={destination} onChange={(event) => setDestination(event.target.value)} />
                            </FormField>
                        </div>
                        <FormField label="Vehicle" htmlFor="delivery-vehicle">
                            <NativeSelect id="delivery-vehicle" name="vehicle" value={vehicle} onChange={(event) => setVehicle(event.target.value === "VAN" ? "VAN" : "BIKE")} className="mt-2">
                                <option value="BIKE">Bike</option><option value="VAN">Van</option>
                            </NativeSelect>
                        </FormField>
                        <p className="text-sm">Delivery fee {formatNpr(vendorDeliveryFee[vehicle])}</p>
                        <FormField label="Special Instructions" htmlFor="delivery-notes">
                            <Textarea id="delivery-notes" name="notes" maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-2" />
                        </FormField>
                        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                        <Button type="submit" disabled={pending || !order}>{pending ? "Requesting…" : "Request Delivery"}</Button>
                    </form>}
                </CardContent>
            </VendorCard>
        </>
    );
}
