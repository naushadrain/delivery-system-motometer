import { CardContent } from "@/components/ui/card";
import { formatNpr } from "@/lib/vendor-data";
import { BarChart, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

/** Sales totals and a live seven-day server-rendered chart. */
export function SalesSummaryCard({ sales, salesByDay }: { sales: { today: number; week: number; month: number; total: number }; salesByDay: { label: string; value: number }[] }) {
    const totals = [
        { label: "Today", value: sales.today }, { label: "This week", value: sales.week },
        { label: "This month", value: sales.month }, { label: "Total sales", value: sales.total },
    ];
    return <VendorCard><VendorCardHeader title="Sales Summary" subtitle="Performance across your store" />
        <CardContent><div className="grid grid-cols-2 gap-4">{totals.map((total) => <div key={total.label}><p className="text-xs text-muted-foreground">{total.label}</p><p className="font-bold tabular-nums">{formatNpr(total.value)}</p></div>)}</div>
            <p className="mt-6 text-xs font-medium text-muted-foreground">Last 7 days</p>
            <BarChart points={salesByDay} formatValue={formatNpr} className="mt-2 h-28" barClassName="bg-[#2A6CE7]/80" />
        </CardContent></VendorCard>;
}
