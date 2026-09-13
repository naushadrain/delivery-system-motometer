import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr } from "@/lib/vendor-data";
import { DataTable, EntityLink, VendorCard, VendorCardHeader, VendorStatus } from "@/components/vendor/ui";

const formatStatus = (status: string) => status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

/** The five newest orders belonging to this vendor only. */
export function RecentOrdersCard({ orders }: { orders: { id: string; customer: string; total: number; status: string }[] }) {
    return <VendorCard className="xl:col-span-2"><VendorCardHeader title="Recent Orders" subtitle="Latest orders from your customers" action={<Button variant="outline" render={<Link href="/vendor/orders" />}>View all</Button>} />
        <CardContent><DataTable headers={["Order", "Customer", "Amount", "Status"]} isEmpty={orders.length === 0} emptyMessage="No orders yet.">{orders.map((order) => <TableRow key={order.id}><TableCell><EntityLink href={`/vendor/orders/${order.id}`}>{order.id}</EntityLink></TableCell><TableCell>{order.customer}</TableCell><TableCell>{formatNpr(order.total)}</TableCell><TableCell><VendorStatus value={formatStatus(order.status)} /></TableCell></TableRow>)}</DataTable></CardContent>
    </VendorCard>;
}
