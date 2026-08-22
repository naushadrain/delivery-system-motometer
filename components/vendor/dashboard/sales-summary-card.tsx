import { CardContent } from "@/components/ui/card";
import { formatNpr, salesByDay, vendorStats } from "@/lib/vendor-data";
import {
    BarChart,
    VendorCard,
    VendorCardHeader,
} from "@/components/vendor/ui";

const TOTALS = [
    { label: "Today", value: vendorStats.todaySales },
    { label: "This week", value: vendorStats.weekSales },
    { label: "This month", value: vendorStats.monthSales },
    { label: "Total sales", value: vendorStats.totalSales },
];

/** Sales totals for the store, plus the last seven days as a bar chart. */
export function SalesSummaryCard() {
    return (
        <VendorCard>
            <VendorCardHeader
                title="Sales Summary"
                subtitle="Performance across your store"
            />

            <CardContent>
                <div className="grid grid-cols-2 gap-4">
                    {TOTALS.map((total) => (
                        <div key={total.label}>
                            <p className="text-xs text-muted-foreground">
                                {total.label}
                            </p>
                            <p className="font-bold tabular-nums">
                                {formatNpr(total.value)}
                            </p>
                        </div>
                    ))}
                </div>

                <p className="mt-6 text-xs font-medium text-muted-foreground">
                    Last 7 days
                </p>

                <BarChart
                    points={salesByDay}
                    formatValue={formatNpr}
                    className="mt-2 h-28"
                    barClassName="bg-[#2A6CE7]/80"
                />
            </CardContent>
        </VendorCard>
    );
}
