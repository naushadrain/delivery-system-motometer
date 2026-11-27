"use client";

import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { DirectoryTablePagination } from "@/components/ui/directory-table";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNpr } from "@/lib/vendor-data";
import { authFetch } from "@/lib/auth-client";
import { ALL_STATUSES, matchesQuery, matchesStatus, statusOptions } from "@/lib/vendor-filters";
import { DataTableCard, EntityLink, ListFilters, MetricGrid, PageTitle, ResultCount, VendorStatus, type MetricItem } from "@/components/vendor/ui";

// Server-rendered vendor inventory list.
type DatabaseProduct = {
    id: string;
    name: string;
    sku: string | null;
    category: string;
    productType: "SHOP_PRODUCT" | "CUSTOMER_PROVIDED";
    vendorProductType: { name: string } | null;
    price: number;
    stock: number;
    status: "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK";
    createdAt: string;
};

const PAGE_SIZE = 20;
const COLUMNS = ["S.N.", "Product", "Type", "SKU", "Category", "Price", "Stock", "Status", "Created", "Action"];
const label = (value: string) => value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function ProductsPage({ query = "", status = ALL_STATUSES, products: initialProducts }: { query?: string; status?: string; products: DatabaseProduct[] }) {
    const [allProducts, setAllProducts] = useState(initialProducts);
    const [page, setPage] = useState(1);
    useEffect(() => {
        let active = true;
        const refreshProducts = async () => {
            try {
                const response = await authFetch("/api/vendor/products", { cache: "no-store" });
                if (!response.ok) return;
                const data = await response.json() as { products: DatabaseProduct[] };
                if (active) setAllProducts(data.products);
            } catch { /* Keep the server-rendered list visible until the next refresh. */ }
        };
        const timer = window.setInterval(refreshProducts, 3_000);
        return () => { active = false; window.clearInterval(timer); };
    }, []);
    const products = allProducts.filter((product) => matchesStatus(status, label(product.status)) && matchesQuery(query, product.name, product.sku, product.category, product.vendorProductType?.name));
    const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const pageProducts = products.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const metrics: MetricItem[] = [
        { label: "Total Products", value: allProducts.length, icon: Package },
        { label: "Active", value: allProducts.filter((product) => product.status === "ACTIVE").length, icon: Package },
        { label: "Out of Stock", value: allProducts.filter((product) => product.status === "OUT_OF_STOCK").length, icon: Package },
        { label: "Low Stock", value: allProducts.filter((product) => product.status === "LOW_STOCK").length, icon: Package },
    ];
    const statuses = statusOptions(allProducts, (product) => label(product.status));

    return <><PageTitle title="Products" description="Manage your store inventory, pricing and availability." action={<Button render={<Link href="/vendor/products/create" />}><Plus />Add Product</Button>} />
        <MetricGrid items={metrics} className="mb-6" />


        <DataTableCard
            headers={COLUMNS}
            isEmpty={products.length === 0}
            emptyMessage="No products match these filters."
            toolbar={
                <ListFilters action="/vendor/products" query={query} status={status} statuses={statuses} searchPlaceholder="Search by product, SKU, type or category...">
                    {products.length <= PAGE_SIZE && <ResultCount shown={pageProducts.length} total={products.length} noun="products" />}
                </ListFilters>
            }
            footer={products.length > PAGE_SIZE && (
                <DirectoryTablePagination label="Product table pagination" page={currentPage} pageCount={totalPages} onPageChange={setPage}>
                    Showing {(currentPage - 1) * PAGE_SIZE + 1}–{(currentPage - 1) * PAGE_SIZE + pageProducts.length} of {products.length} products
                </DirectoryTablePagination>
            )}
        >
            {pageProducts.map((product, index) => <TableRow key={product.id}><TableCell className="tabular-nums text-muted-foreground">{(currentPage - 1) * PAGE_SIZE + index + 1}</TableCell><TableCell><EntityLink href={`/vendor/products/${product.id}`}>{product.name}</EntityLink></TableCell><TableCell>{product.vendorProductType?.name ?? (product.productType === "CUSTOMER_PROVIDED" ? "Customer-provided" : "Shop product")}</TableCell><TableCell>{product.sku || "—"}</TableCell><TableCell>{product.category}</TableCell><TableCell className="tabular-nums">{product.productType === "CUSTOMER_PROVIDED" ? "Not for sale" : formatNpr(product.price)}</TableCell><TableCell className="tabular-nums">{product.stock}</TableCell><TableCell><VendorStatus value={label(product.status)} /></TableCell><TableCell>{new Date(product.createdAt).toLocaleDateString()}</TableCell><TableCell><Button size="sm" variant="ghost" render={<Link href={`/vendor/products/${product.id}/edit`} />}>Edit</Button></TableCell></TableRow>)}
        </DataTableCard>
    </>;
}
