import { MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { getDeliveryById } from "@/lib/vendor-data";
import {
    DetailField,
    PageTitle,
    Timeline,
    VendorCard,
    VendorCardHeader,
    VendorStatus,
} from "@/components/vendor/ui";

const TIMELINE_STEPS = [
    "Request Created",
    "Rider Assigned",
    "Pickup Confirmed",
    "Picked Up",
    "On the Way",
    "Delivered",
];

/** How far through `TIMELINE_STEPS` a delivery with the given status has got. */
function completedSteps(status: string): number {
    const reached: Record<string, number> = {
        Pending: 1,
        Assigned: 2,
        "On the Way": 5,
        Delivered: 6,
        Cancelled: 1,
    };
    return reached[status] ?? 1;
}

export function DeliveryDetailsPage({ id }: { id: string }) {
    const delivery = getDeliveryById(id);

    return (
        <>
            <PageTitle
                title={delivery.id}
                description={`Order ${delivery.orderId} · requested ${delivery.date}`}
                action={
                    <div className="flex items-center gap-2">
                        <VendorStatus value={delivery.status} />
                        <Button>Track Delivery</Button>
                        <Button variant="outline">Contact Rider</Button>
                    </div>
                }
            />

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <VendorCard>
                        <CardContent className="flex h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#0B1628]">
                            <div className="rounded-full bg-white p-3 shadow dark:bg-slate-800">
                                <MapPin aria-hidden className="size-8 text-[#2A6CE7]" />
                            </div>

                            <p className="font-medium">Live map preview</p>
                            <p className="text-xs text-muted-foreground">
                                Route tracking arrives with the maps integration.
                            </p>
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Delivery Timeline" />

                        <CardContent>
                            <Timeline
                                steps={TIMELINE_STEPS}
                                completed={completedSteps(delivery.status)}
                            />
                        </CardContent>
                    </VendorCard>
                </div>

                <div className="space-y-6">
                    <VendorCard>
                        <VendorCardHeader title="Route" />

                        <CardContent className="space-y-4 text-sm">
                            <DetailField label="Pickup">{delivery.pickup}</DetailField>
                            <DetailField label="Destination">
                                {delivery.destination}
                            </DetailField>
                            <DetailField label="ETA">{delivery.eta}</DetailField>
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Rider" />

                        <CardContent className="space-y-3 text-sm">
                            <p className="font-semibold">{delivery.rider}</p>

                            <p className="flex items-center gap-2">
                                <Phone aria-hidden className="size-4 text-[#2A6CE7]" />
                                {delivery.riderPhone}
                            </p>

                            <p className="text-muted-foreground">
                                {delivery.vehicle} · {delivery.vehicleNumber}
                            </p>
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Customer" />

                        <CardContent className="space-y-3 text-sm">
                            <p className="font-semibold">{delivery.customer}</p>

                            <p className="flex items-center gap-2">
                                <Phone aria-hidden className="size-4 text-[#2A6CE7]" />
                                {delivery.customerPhone}
                            </p>
                        </CardContent>
                    </VendorCard>
                </div>
            </div>
        </>
    );
}
