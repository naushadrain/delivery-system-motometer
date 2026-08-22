import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Boxes, Package, Pencil, Store, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/dashboard/stat-card";
import {
    StatusBadge,
    productStatusStyles,
    vendorStatusStyles,
} from "@/components/dashboard/status-badge";
import {
    DetailCard,
    DetailCell,
    DetailLink,
    DetailList,
    DetailPageHeader,
    DetailRow,
    DetailTable,
} from "@/components/dashboard/detail";
import {
    getProductById,
    getProductsByVendor,
    getVendorByName,
} from "@/lib/mock-data";

export async function generateMetadata({
    params,
}: PageProps<"/products/[id]">): Promise<Metadata> {
    const { id } = await params;
    const product = getProductById(id);

    return { title: product ? `${product.name} — Product` : "Product not found" };
}

export default async function ProductDetailPage({
    params,
}: PageProps<"/products/[id]">) {
    const { id } = await params;
    const product = getProductById(id);

    if (!product) notFound();

    const vendor = getVendorByName(product.vendor);
    const siblings = getProductsByVendor(product.vendor).filter(
        (p) => p.id !== product.id
    );

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/products"
                backLabel="Back to Products"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Products", href: "/products" },
                    { label: product.name },
                ]}
                title={product.name}
                meta={`${product.id} · ${product.category} · Sold by ${product.vendor}`}
                badge={
                    <StatusBadge
                        status={product.status}
                        styles={productStatusStyles}
                    />
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            className="h-9 border-slate-200 dark:border-slate-700"
                        >
                            <Pencil className="h-4 w-4" />
                            Edit Product
                        </Button>

                        <Button className="h-9 bg-[#2A6CE7] hover:bg-[#1F5AC9]">
                            <Boxes className="h-4 w-4" />
                            Update Stock
                        </Button>
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Price"
                    value={product.price}
                    icon={Tag}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-[#2A6CE7]"
                />
                <StatCard
                    title="Stock On Hand"
                    value={String(product.stock)}
                    icon={Boxes}
                    iconBg="bg-indigo-50 dark:bg-indigo-500/10"
                    iconColor="text-indigo-600 dark:text-indigo-400"
                />
                <StatCard
                    title="Category"
                    value={product.category}
                    icon={Package}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Vendor"
                    value={product.vendor}
                    icon={Store}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
            </div>

            <div className="grid gap-5 xl:grid-cols-3">
                <DetailCard
                    title="Product Information"
                    description="Catalogue record for this listing."
                    icon={Package}
                    className="xl:col-span-2"
                >
                    <DetailList
                        columns={2}
                        items={[
                            { label: "Product ID", value: product.id },
                            { label: "Product Name", value: product.name },
                            { label: "Category", value: product.category },
                            { label: "Price", value: product.price },
                            { label: "Stock Quantity", value: product.stock },
                            {
                                label: "Status",
                                value: (
                                    <StatusBadge
                                        status={product.status}
                                        styles={productStatusStyles}
                                    />
                                ),
                            },
                        ]}
                    />
                </DetailCard>

                <DetailCard
                    title="Vendor"
                    description="The store that lists this product."
                    icon={Store}
                >
                    {vendor ? (
                        <DetailList
                            columns={1}
                            items={[
                                {
                                    label: "Store",
                                    value: vendor.name,
                                    href: `/vendors/${vendor.id}`,
                                },
                                { label: "Owner", value: vendor.owner },
                                { label: "Phone", value: vendor.phone },
                                { label: "Location", value: vendor.location },
                                {
                                    label: "Vendor Status",
                                    value: (
                                        <StatusBadge
                                            status={vendor.status}
                                            styles={vendorStatusStyles}
                                        />
                                    ),
                                },
                            ]}
                        />
                    ) : (
                        <p className="py-6 text-center text-sm text-slate-400">
                            This product isn&apos;t linked to a known vendor.
                        </p>
                    )}
                </DetailCard>
            </div>

            <DetailCard
                title="More From This Vendor"
                description="Other products listed by the same store."
                icon={Boxes}
            >
                <DetailTable
                    head={["Product", "Category", "Price", "Stock", "Status"]}
                    isEmpty={siblings.length === 0}
                    emptyLabel="This vendor has no other products."
                >
                    {siblings.map((sibling) => (
                        <DetailRow key={sibling.id}>
                            <DetailCell>
                                <DetailLink href={`/products/${sibling.id}`}>
                                    {sibling.name}
                                </DetailLink>
                            </DetailCell>
                            <DetailCell>{sibling.category}</DetailCell>
                            <DetailCell strong>{sibling.price}</DetailCell>
                            <DetailCell>{sibling.stock}</DetailCell>
                            <DetailCell>
                                <StatusBadge
                                    status={sibling.status}
                                    styles={productStatusStyles}
                                />
                            </DetailCell>
                        </DetailRow>
                    ))}
                </DetailTable>
            </DetailCard>
        </div>
    );
}
