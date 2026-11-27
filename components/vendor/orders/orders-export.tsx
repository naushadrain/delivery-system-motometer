"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { exportTable } from "@/lib/table-export";
import { formatDeliveryDate } from "@/lib/vendor-delivery-data";
import { orderLabel, type VendorOrder } from "@/lib/vendor-order-list";

export function OrdersExport({ headers, orders }: { headers: string[]; orders: VendorOrder[] }) {
    function download() {
        void exportTable("csv", {
            title: "Vendor Orders", filename: "vendor-orders", headers,
            rows: orders.map((order) => [order.order_number, order.customer_name, String(order.item_count), String(order.total),
                orderLabel(order.payment_status), order.requires_delivery ? "Delivery" : "Pickup", orderLabel(order.order_status), formatDeliveryDate(order.created_at)]),
        }).catch(() => toast.add({ title: "Unable to export orders", type: "error" }));
    }
    return <Button type="button" size="sm" variant="outline" disabled={!orders.length} onClick={download}><Download />Export CSV</Button>;
}
