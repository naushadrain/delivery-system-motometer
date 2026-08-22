import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { vendorDeliveries } from "@/lib/vendor-data";
import {
    EntityLink,
    VendorCard,
    VendorCardHeader,
    VendorStatus,
} from "@/components/vendor/ui";

const PREVIEW_COUNT = 3;

/** Compact preview of the deliveries currently out on the road. */
export function ActiveDeliveriesCard() {
    return (
        <VendorCard>
            <VendorCardHeader
                title="Active Deliveries"
                subtitle="Live delivery work in progress"
                action={
                    <Button
                        variant="outline"
                        render={<Link href="/vendor/deliveries" />}
                    >
                        View all
                    </Button>
                }
            />

            <CardContent className="space-y-3">
                {vendorDeliveries.slice(0, PREVIEW_COUNT).map((delivery) => (
                    <div
                        key={delivery.id}
                        className="rounded-xl border p-3 dark:border-slate-800"
                    >
                        <div className="flex justify-between">
                            <EntityLink href={`/vendor/deliveries/${delivery.id}`}>
                                {delivery.id}
                            </EntityLink>
                            <VendorStatus value={delivery.status} />
                        </div>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {delivery.pickup}{" "}
                            <ChevronRight className="inline size-3" />{" "}
                            {delivery.destination}
                        </p>

                        <p className="mt-2 text-xs">
                            Rider: {delivery.rider} · {delivery.vehicle} · ETA{" "}
                            {delivery.eta}
                        </p>
                    </div>
                ))}
            </CardContent>
        </VendorCard>
    );
}
