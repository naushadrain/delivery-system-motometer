import { CheckCircle2 } from "lucide-react";

import { CardContent } from "@/components/ui/card";
import { TableCell, TableRow } from "@/components/ui/table";
import {
    formatNpr,
    ordersByDay,
    salesByMonth,
    topProducts,
    vendorStats,
} from "@/lib/vendor-data";
import {
    BarChart,
    DataTable,
    MetricGrid,
    NativeSelect,
    PageTitle,
    VendorCard,
    VendorCardHeader,
    type MetricItem,
} from "@/components/vendor/ui";

const DATE_RANGES = ["Last 30 Days", "Today", "7 Days", "3 Months"];

const METRICS: MetricItem[] = [
    {
        label: "Total Revenue",
        value: formatNpr(vendorStats.monthSales),
        icon: CheckCircle2,
    },
    { label: "Total Orders", value: 1280, icon: CheckCircle2 },
    {
        label: "Avg. Order Value",
        value: formatNpr(vendorStats.avgOrderValue),
        icon: CheckCircle2,
    },
    { label: "Completed", value: 1156, icon: CheckCircle2 },
    {
        label: "Cancellation Rate",
        value: `${vendorStats.cancellationRate}%`,
        icon: CheckCircle2,
    },
];

export function ReportsPage() {
    return (
        <>
            <PageTitle
                title="Reports"
                description="Track sales, orders and delivery performance."
                action={
                    <NativeSelect
                        aria-label="Reporting period"
                        options={DATE_RANGES}
                    />
                }
            />

            <MetricGrid items={METRICS} columns="grid-cols-2 lg:grid-cols-5" />

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <VendorCard>
                    <VendorCardHeader
                        title="Revenue"
                        subtitle="Monthly revenue for the last six months"
                    />

                    <CardContent>
                        <BarChart
                            points={salesByMonth}
                            formatValue={formatNpr}
                            className="h-52 gap-3"
                        />
                    </CardContent>
                </VendorCard>

                <VendorCard>
                    <VendorCardHeader
                        title="Orders"
                        subtitle="Orders received per day this week"
                    />

                    <CardContent>
                        <BarChart
                            points={ordersByDay}
                            className="h-52 gap-3"
                            barClassName="bg-brand-cyan"
                        />
                    </CardContent>
                </VendorCard>
            </div>

            <VendorCard className="mt-6">
                <VendorCardHeader
                    title="Top Products"
                    subtitle="Best sellers by revenue"
                />

                <CardContent>
                    <DataTable
                        headers={["Product", "Units Sold", "Orders", "Revenue"]}
                    >
                        {topProducts.map((product) => (
                            <TableRow key={product.name}>
                                <TableCell className="font-medium">
                                    {product.name}
                                </TableCell>
                                <TableCell className="tabular-nums">
                                    {product.unitsSold.toLocaleString("en-IN")}
                                </TableCell>
                                <TableCell className="tabular-nums">
                                    {product.orders.toLocaleString("en-IN")}
                                </TableCell>
                                <TableCell className="tabular-nums">
                                    {formatNpr(product.revenue)}
                                </TableCell>
                            </TableRow>
                        ))}
                    </DataTable>
                </CardContent>
            </VendorCard>
        </>
    );
}
