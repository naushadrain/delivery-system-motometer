import { CardContent } from "@/components/ui/card";
import { ProportionBar, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

/** Current order stages calculated from the vendor's database records. */
export function OrderOverviewCard({ counts }: { counts: Record<"PENDING" | "PROCESSING" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED", number> }) {
    const rows = [{ label: "Pending", count: counts.PENDING }, { label: "Processing", count: counts.PROCESSING }, { label: "Ready for Delivery", count: counts.READY }, { label: "Out for Delivery", count: counts.OUT_FOR_DELIVERY }, { label: "Delivered", count: counts.DELIVERED }, { label: "Cancelled", count: counts.CANCELLED }];
    const total = rows.reduce((sum, row) => sum + row.count, 0);
    const busiest = Math.max(...rows.map((row) => row.count), 1);
    return <VendorCard><VendorCardHeader title="Order Overview" subtitle={`${total} orders in the pipeline`} />
        <CardContent className="space-y-4">{rows.map((row) => <ProportionBar key={row.label} label={row.label} value={row.count} max={busiest} />)}</CardContent>
    </VendorCard>;
}
