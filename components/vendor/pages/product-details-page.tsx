import Link from "next/link";
import { Package, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { formatNpr } from "@/lib/vendor-data";
import { formatDeliveryDate } from "@/lib/vendor-delivery-data";
import {
    DetailField,
    MetricGrid,
    PageTitle,
    ProportionBar,
    VendorCard,
    VendorCardHeader,
    VendorStatus,
    type MetricItem,
} from "@/components/vendor/ui";

export function ProductDetailsPage({ product }: { product: {
    id: string; name: string; sku: string | null; category: string; description: string | null;
    price: number; discountPrice: number | null; status: "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK";
    stock: number; lowStockAlert: number; createdAt: Date; productType: string; vendorProductType: { name: string } | null;
    totalSold: number; totalOrders: number; revenue: number;
} }) {
    const status = { ACTIVE: "Active", LOW_STOCK: "Low Stock", OUT_OF_STOCK: "Out of Stock" }[product.status];
    const salesMetrics: MetricItem[] = [
        {
            label: "Total Sold",
            value: product.totalSold.toLocaleString("en-IN"),
            icon: ShoppingCart,
        },
        {
            label: "Total Orders",
            value: product.totalOrders.toLocaleString("en-IN"),
            icon: ShoppingCart,
        },
        {
            label: "Revenue",
            value: formatNpr(product.revenue),
            icon: ShoppingCart,
        },
    ];

    return (
        <>
            <PageTitle
                title={product.name}
                description={[product.sku, product.category].filter(Boolean).join(" · ")}
                action={
                    <div className="flex gap-2">
                        <Button
                            render={<Link href={`/vendor/products/${product.id}/edit`} />}
                        >
                            Edit Product
                        </Button>

                        <Button variant="outline" render={<Link href="/vendor/products" />}>Back to Products</Button>
                    </div>
                }
            />

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6">
                    <VendorCard>
                        <CardContent className="flex aspect-square items-center justify-center rounded-xl bg-blue-50/60 p-6 dark:bg-blue-500/5">
                            <Package
                                aria-hidden
                                className="size-24 text-primary"
                            />
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Inventory" />

                        <CardContent>
                            <ProportionBar
                                label="Stock on hand"
                                value={product.stock}
                                max={Math.max(1, product.stock, product.lowStockAlert)}
                                barClassName={
                                    product.stock === 0
                                        ? "bg-rose-500"
                                        : product.stock <= product.lowStockAlert
                                          ? "bg-amber-500"
                                          : "bg-emerald-500"
                                }
                            />

                            <p className="mt-3 text-xs text-muted-foreground">
                                {product.stock === 0
                                    ? "Out of stock — restock to keep selling."
                                    : `${product.stock} units available.`}
                            </p>
                        </CardContent>
                    </VendorCard>
                </div>

                <div className="space-y-6 lg:col-span-2">
                    <VendorCard>
                        <VendorCardHeader title="Product Details" />

                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <DetailField label="Price" emphasis="value">
                                {formatNpr(product.price)}
                            </DetailField>

                            <DetailField label="Discount price" emphasis="value">
                                {product.discountPrice !== null
                                    ? formatNpr(product.discountPrice)
                                    : "—"}
                            </DetailField>

                            <DetailField label="Status">
                                <VendorStatus value={status} />
                            </DetailField>

                            <DetailField label="Added on" emphasis="value">
                                {formatDeliveryDate(product.createdAt.toISOString())}
                            </DetailField>

                            <DetailField label="Product Type">
                                {product.vendorProductType?.name ?? (product.productType === "CUSTOMER_PROVIDED" ? "Customer-provided" : "Shop product")}
                            </DetailField>

                            <p className="text-sm text-muted-foreground sm:col-span-2">
                                {product.description}
                            </p>
                        </CardContent>
                    </VendorCard>

                    <MetricGrid items={salesMetrics} columns="sm:grid-cols-3" />
                </div>
            </div>
        </>
    );
}
