import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { EntityLink, VendorCard, VendorCardHeader, VendorStatus } from "@/components/vendor/ui";

const formatStatus = (status: string) => status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

/** Delivery-required orders ready or already out for delivery. */
export function ActiveDeliveriesCard({ deliveries }: { deliveries: { orderNumber: string; customer: string; pickup: string; destination: string | null; vehicle: string | null; status: string }[] }) {
    return <VendorCard><VendorCardHeader title="Active Deliveries" subtitle="Live delivery work in progress" action={<Button variant="outline" render={<Link href="/vendor/deliveries" />}>View all</Button>} />
        <CardContent className="space-y-3">{deliveries.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No active deliveries right now.</p> : deliveries.map((delivery) => <div key={delivery.orderNumber} className="rounded-xl border p-3 dark:border-slate-800"><div className="flex justify-between"><EntityLink href={`/vendor/deliveries/${delivery.orderNumber}`}>{delivery.orderNumber}</EntityLink><VendorStatus value={formatStatus(delivery.status)} /></div><p className="mt-2 text-sm text-muted-foreground">{delivery.pickup} <ChevronRight className="inline size-3" /> {delivery.destination ?? "Destination pending"}</p><p className="mt-2 text-xs">{delivery.customer} · {delivery.vehicle ?? "Vehicle not assigned"}</p></div>)}</CardContent>
    </VendorCard>;
}
