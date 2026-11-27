import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ReportDownloads } from "@/components/vendor/report-downloads";
import { VendorDirectoryTable } from "@/components/vendor/vendor-directory-table";
import { formatNpr } from "@/lib/vendor-data";
import { reportPeriods, type VendorReport } from "@/lib/vendor-reports";
import { BarChart, MetricGrid, NativeSelect, PageTitle, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

function statusLabel(value: string) {
    const labels: Record<string, string> = {
        COD: "Cash on delivery",
        CASH_STORE: "Paid at store",
        ONLINE: "Online payment",
    };
    return labels[value] ?? (value === value.toUpperCase() ? value.toLowerCase().replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase()) : value);
}

export function ReportsPage({ period, report }: { period: keyof typeof reportPeriods; report: VendorReport }) {
    const cancellationRate = report.orders ? (report.cancelled / report.orders * 100).toFixed(1) : "0";
    const metrics = [
        { label: "Paid Revenue", value: formatNpr(report.revenue) },
        { label: "Total Orders", value: report.orders },
        { label: "Average Order Value", value: formatNpr(Math.round(report.orderValue)) },
        { label: "Completed Orders", value: report.completed },
        { label: "Cancelled Orders", value: report.cancelled },
        { label: "Cancellation Rate", value: `${cancellationRate}%` },
        { label: "Paid Orders", value: report.paidOrders },
        { label: "Customers", value: report.customers },
        { label: "Delivery Orders", value: report.deliveries },
        { label: "Delivered Orders", value: report.delivered },
    ];
    const exportRows = [
        ["Period", "Frequency", reportPeriods[period].label, "", ""],
        ["Period", "From (Nepal time)", report.from, "", ""],
        ["Period", "Through (Nepal time)", report.through, "", ""],
        ...metrics.map(({ label, value }) => ["Summary", label, String(value), "", ""]),
        ...report.buckets.map(({ label, orders, revenue }) => ["Trend", label, "", String(orders), String(revenue)]),
        ...report.products.map(({ name, units, orders, revenue }) => ["Product", name, String(units), String(orders), String(revenue)]),
        ...report.breakdown.map(({ group, label, orders, revenue }) => [group, statusLabel(label), "", String(orders), String(revenue)]),
    ];
    const range = report.from === report.through ? report.from : `${report.from} to ${report.through}`;
    const minChartWidth = report.buckets.length * 25;

    return (
        <>
            <PageTitle title="Reports" description="Track sales, orders, customers and deliveries for your store." />
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-xl border bg-card p-4">
                <form method="get" action="/vendor/reports" key={`${period}:${report.selectedDate}`} className="flex flex-wrap items-end gap-3">
                    <label className="grid gap-1 text-sm font-medium">
                        Period
                        <NativeSelect name="period" defaultValue={period}>
                            {Object.entries(reportPeriods).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
                        </NativeSelect>
                    </label>
                    <label className="grid gap-1 text-sm font-medium">
                        Date within period
                        <Input name="date" type="date" defaultValue={report.selectedDate} required />
                    </label>
                    <Button type="submit">Generate report</Button>
                </form>
                <ReportDownloads filename={`vendor-report-${period}-${report.from}`} rows={exportRows} />
            </div>
            <p className="mb-4 text-sm text-muted-foreground">{range} · Nepal time. Revenue is based on paid, non-cancelled orders placed in this period.</p>
            <MetricGrid items={metrics.map((metric) => ({ ...metric, icon: CheckCircle2 }))} columns="grid-cols-2 lg:grid-cols-5" />

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {(["revenue", "orders"] as const).map((key) => (
                    <VendorCard key={key} className="min-w-0">
                        <VendorCardHeader title={key === "revenue" ? "Paid Revenue" : "Orders"} />
                        <CardContent>
                            {report.orders ? (
                                <div className="overflow-x-auto">
                                    <div style={{ minWidth: minChartWidth }}>
                                        <BarChart points={report.buckets.map((entry) => ({ label: entry.label, value: entry[key] }))}
                                            formatValue={key === "revenue" ? formatNpr : undefined}
                                            barClassName={key === "orders" ? "bg-brand-cyan" : undefined} className="h-52 gap-1.5" />
                                    </div>
                                </div>
                            ) : <p className="text-sm text-muted-foreground">No orders in this period.</p>}
                        </CardContent>
                    </VendorCard>
                ))}
            </div>

            <div className="mt-6 space-y-6" key={`${period}:${report.from}`}>
                <section aria-labelledby="product-sales">
                    <h3 id="product-sales" className="mb-3 text-lg font-semibold">Product Sales</h3>
                    <VendorDirectoryTable title="Product Sales" emptyMessage="No paid product sales in this period."
                        columns={[{ title: "Product" }, { title: "Units Sold" }, { title: "Orders" }, { title: "Item Sales", format: "currency" }]}
                        rows={report.products.map(({ id, name, units, orders, revenue }) => ({ id, values: [name, units, orders, revenue] }))} />
                </section>
                <section aria-labelledby="order-breakdown">
                    <h3 id="order-breakdown" className="mb-3 text-lg font-semibold">Order Breakdown</h3>
                    <VendorDirectoryTable title="Order Breakdown" emptyMessage="No orders in this period."
                        columns={[{ title: "Category" }, { title: "Type" }, { title: "Orders" }, { title: "Paid Revenue", format: "currency" }]}
                        rows={report.breakdown.map(({ group, label, orders, revenue }) => ({
                            id: `${group}:${label}`, values: [group, statusLabel(label), orders, revenue],
                        }))} />
                </section>
            </div>
        </>
    );
}
