import Link from "next/link";
import { Package, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr, vendorProducts } from "@/lib/vendor-data";
import {
    ALL_STATUSES,
    matchesQuery,
    matchesStatus,
    statusOptions,
} from "@/lib/vendor-filters";
import {
    DataTableCard,
    EntityLink,
    ListFilters,
    MetricGrid,
    PageTitle,
    ResultCount,
    VendorStatus,
    type MetricItem,
} from "@/components/vendor/ui";

// Catalogue-wide figures. `vendorProducts` is only a 10-row sample of the
// 86-product catalogue, so these stay as placeholders until the API lands.
const METRICS: MetricItem[] = [
    { label: "Total Products", value: 86, icon: Package },
    { label: "Active", value: 78, icon: Package },
    { label: "Out of Stock", value: 3, icon: Package },
    { label: "Low Stock", value: 5, icon: Package },
];

const COLUMNS = [
    "Product",
    "SKU",
    "Category",
    "Price",
    "Stock",
    "Status",
    "Created",
    "Action",
];

const STATUSES = statusOptions(vendorProducts, (product) => product.status);

export function ProductsPage({
    query = "",
    status = ALL_STATUSES,
}: {
    query?: string;
    status?: string;
}) {
    const products = vendorProducts.filter(
        (product) =>
            matchesStatus(status, product.status) &&
            matchesQuery(query, product.name, product.sku, product.category)
    );

    return (
        <>
            <PageTitle
                title="Products"
                description="Manage your store inventory, pricing and availability."
                action={
                    <Button render={<Link href="/vendor/products/create" />}>
                        <Plus />
                        Add Product
                    </Button>
                }
            />

            <MetricGrid items={METRICS} className="mb-6" />

            <ListFilters
                action="/vendor/products"
                query={query}
                status={status}
                statuses={STATUSES}
                searchPlaceholder="Search by product, SKU or category..."
            />

            <ResultCount
                shown={products.length}
                total={vendorProducts.length}
                noun="products"
            />

            <DataTableCard
                headers={COLUMNS}
                isEmpty={products.length === 0}
                emptyMessage="No products match these filters."
            >
                {products.map((product) => (
                    <TableRow key={product.id}>
                        <TableCell>
                            <EntityLink href={`/vendor/products/${product.id}`}>
                                {product.name}
                            </EntityLink>
                        </TableCell>
                        <TableCell>{product.sku}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell className="tabular-nums">
                            {formatNpr(product.price)}
                        </TableCell>
                        <TableCell className="tabular-nums">{product.stock}</TableCell>
                        <TableCell>
                            <VendorStatus value={product.status} />
                        </TableCell>
                        <TableCell>{product.createdDate}</TableCell>
                        <TableCell>
                            <Button
                                size="sm"
                                variant="ghost"
                                render={
                                    <Link href={`/vendor/products/${product.id}/edit`} />
                                }
                            >
                                Edit
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </DataTableCard>
        </>
    );
}
