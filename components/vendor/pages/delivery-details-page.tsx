import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { DetailField, PageTitle, VendorCard, VendorCardHeader, VendorStatus } from "@/components/vendor/ui";
import { deliveryStatusLabels, deliveryVehicleLabel, formatDeliveryDate, type VendorDelivery } from "@/lib/vendor-delivery-data";
import { formatNpr } from "@/lib/vendor-data";

export function DeliveryDetailsPage({ delivery }: { delivery: VendorDelivery }) {
    return (
        <>
            <PageTitle
                title={`Delivery for ${delivery.orderNumber}`}
                description={`Requested ${formatDeliveryDate(delivery.requestedAt)}`}
                action={
                    <Button variant="outline" render={<Link href="/vendor/deliveries" />}>
                        <ArrowLeft aria-hidden="true" />
                        Back to deliveries
                    </Button>
                }
            />

            <div className="grid gap-4 lg:grid-cols-3">
                <VendorCard>
                    <VendorCardHeader title="Route" />
                    <CardContent className="space-y-4 text-sm">
                        <DetailField label="Pickup">{delivery.pickup}</DetailField>
                        <DetailField label="Destination">{delivery.destination ?? "Not specified"}</DetailField>
                    </CardContent>
                </VendorCard>
                <VendorCard>
                    <VendorCardHeader title="Delivery details" />
                    <CardContent className="space-y-4 text-sm">
                        <DetailField label="Status"><VendorStatus value={deliveryStatusLabels[delivery.status]} /></DetailField>
                        <DetailField label="Vehicle">{deliveryVehicleLabel(delivery.vehicle)}</DetailField>
                        <DetailField label="Delivery fee">{formatNpr(delivery.fee)}</DetailField>
                    </CardContent>
                </VendorCard>
                <VendorCard>
                    <VendorCardHeader title="Customer" />
                    <CardContent className="space-y-4 text-sm">
                        <DetailField label="Name">{delivery.customer}</DetailField>
                        <DetailField label="Phone">{delivery.customerPhone}</DetailField>
                    </CardContent>
                </VendorCard>
            </div>
        </>
    );
}
