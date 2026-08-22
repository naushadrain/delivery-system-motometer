import { CardContent } from "@/components/ui/card";
import { orderStatusCounts } from "@/lib/vendor-data";
import {
    ProportionBar,
    VendorCard,
    VendorCardHeader,
} from "@/components/vendor/ui";

/** Display labels paired with the counts from `orderStatusCounts`. */
const OVERVIEW_ROWS = [
    { label: "Pending", count: orderStatusCounts.Pending },
    { label: "Processing", count: orderStatusCounts.Processing },
    { label: "Ready for Delivery", count: orderStatusCounts.Ready },
    { label: "Delivered", count: orderStatusCounts.Delivered },
    { label: "Cancelled", count: orderStatusCounts.Cancelled },
];

const TOTAL = OVERVIEW_ROWS.reduce((sum, row) => sum + row.count, 0);
const BUSIEST = Math.max(...OVERVIEW_ROWS.map((row) => row.count));

/** How many orders sit in each stage, with bars showing relative volume. */
export function OrderOverviewCard() {
    return (
        <VendorCard>
            <VendorCardHeader
                title="Order Overview"
                subtitle={`${TOTAL} orders in the pipeline`}
            />

            <CardContent className="space-y-4">
                {OVERVIEW_ROWS.map((row) => (
                    <ProportionBar
                        key={row.label}
                        label={row.label}
                        value={row.count}
                        max={BUSIEST}
                    />
                ))}
            </CardContent>
        </VendorCard>
    );
}
