import Link from "next/link";
import { Package, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { formatNpr, getProductById } from "@/lib/vendor-data";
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

/** Stock level treated as "full" for the gauge. */
const STOCK_TARGET = 250;

export function ProductDetailsPage({ id }: { id: string }) {
    const product = getProductById(id);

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
                description={`${product.sku} · ${product.category}`}
                action={
                    <div className="flex gap-2">
                        <Button
                            render={<Link href={`/vendor/products/${product.id}/edit`} />}
                        >
                            Edit Product
                        </Button>

                        <Button variant="destructive">Delete</Button>
                    </div>
                }
            />

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6">
                    <VendorCard>
                        <CardContent className="flex aspect-square items-center justify-center rounded-xl bg-blue-50/60 p-6 dark:bg-blue-500/5">
                            <Package
                                aria-hidden
                                className="size-24 text-[#2A6CE7]"
                            />
                        </CardContent>
                    </VendorCard>

                    <VendorCard>
                        <VendorCardHeader title="Inventory" />

                        <CardContent>
                            <ProportionBar
                                label="Stock on hand"
                                value={product.stock}
                                max={STOCK_TARGET}
                                barClassName={
                                    product.stock === 0
                                        ? "bg-rose-500"
                                        : product.stock < 20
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
                                {product.discountPrice
                                    ? formatNpr(product.discountPrice)
                                    : "—"}
                            </DetailField>

                            <DetailField label="Status">
                                <VendorStatus value={product.status} />
                            </DetailField>

                            <DetailField label="Added on" emphasis="value">
                                {product.createdDate}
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
