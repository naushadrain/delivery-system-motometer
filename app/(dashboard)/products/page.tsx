"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Loader2, Plus, Package, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, productStatusStyles } from "@/components/dashboard/status-badge";
import { authFetch } from "@/lib/auth-client";
import { useRequireRole } from "@/lib/use-require-role";

type ApiProductStatus = "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK";

type ApiProduct = {
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    status: ApiProductStatus;
    vendor: { id: string; businessName: string; city: string; district: string };
};

const statusLabels: Record<ApiProductStatus, string> = {
    ACTIVE: "Active",
    LOW_STOCK: "Low Stock",
    OUT_OF_STOCK: "Out of Stock",
};

export default function ProductsPage() {
    const { checked } = useRequireRole(["SUPER_ADMIN"]);

    const [products, setProducts] = useState<ApiProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    useEffect(() => {
        if (!checked) return;

        let cancelled = false;

        (async () => {
            setIsLoading(true);
            setError(null);

            try {
                const res = await authFetch("/api/products");
                const data = await res.json();

                if (!res.ok) {
                    if (!cancelled) setError(data.message ?? "Unable to load products.");
                    return;
                }

                if (!cancelled) setProducts(data.products);
            } catch {
                if (!cancelled) setError("Unable to load products. Please try again.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [checked]);

    const categoryOptions = useMemo(
        () => Array.from(new Set(products.map((p) => p.category))),
        [products],
    );

    const total = products.length;
    const active = products.filter((p) => p.status === "ACTIVE").length;
    const lowStock = products.filter((p) => p.status === "LOW_STOCK").length;
    const outOfStock = products.filter((p) => p.status === "OUT_OF_STOCK").length;

    const filtered = useMemo(() => {
        return products
            .filter((p) => (category === "All" ? true : p.category === category))
            .filter((p) =>
                search.trim() === ""
                    ? true
                    : `${p.name} ${p.vendor.businessName}`.toLowerCase().includes(search.toLowerCase())
            );
    }, [search, category, products]);

    if (!checked) return null;

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Management"
                title="Products"
                subtitle="Browse the product catalog across all vendors."
                actions={
                    <Button
                        className="bg-brand-blue hover:bg-brand-blue-hover"
                        render={<Link href="/products/add" />}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Product
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Products"
                    value={String(total)}
                    icon={Package}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
                />
                <StatCard
                    title="Active"
                    value={String(active)}
                    icon={CheckCircle2}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Low Stock"
                    value={String(lowStock)}
                    icon={AlertTriangle}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
                <StatCard
                    title="Out of Stock"
                    value={String(outOfStock)}
                    icon={XCircle}
                    iconBg="bg-red-50 dark:bg-red-500/10"
                    iconColor="text-red-600 dark:text-red-400"
                />
            </div>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-card">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search product or vendor..."
                        filters={[
                            {
                                label: "Category",
                                value: category,
                                onChange: setCategory,
                                options: categoryOptions,
                            },
                        ]}
                    />

                    <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Product</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Vendor</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Category</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Price</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 sm:table-cell">Stock</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Status</th>
                                    <th className="px-4 py-3 text-right font-medium text-slate-500">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {isLoading && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                            <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                                        </td>
                                    </tr>
                                )}

                                {!isLoading && error && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-sm text-red-500">
                                            {error}
                                        </td>
                                    </tr>
                                )}

                                {!isLoading &&
                                    !error &&
                                    filtered.map((product) => (
                                        <tr key={product.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{product.name}</td>
                                            <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">
                                                {product.vendor.businessName}
                                            </td>
                                            <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{product.category}</td>
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">Rs. {product.price}</td>
                                            <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">{product.stock}</td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={statusLabels[product.status]} styles={productStatusStyles} />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`View ${product.name}`}
                                                    render={<Link href={`/products/${product.id}`} />}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}

                                {!isLoading && !error && filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No products match your filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
