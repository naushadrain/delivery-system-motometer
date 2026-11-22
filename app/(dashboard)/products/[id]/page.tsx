"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Boxes, Loader2, Package, Pencil, Store, Tag, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { StatCard } from "@/components/dashboard/stat-card";
import {
    StatusBadge,
    productStatusStyles,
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
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { toast } from "@/components/ui/toast";
import { authFetch } from "@/lib/auth-client";
import { useRequireRole } from "@/lib/use-require-role";
import { inputClass, selectTriggerClass } from "@/components/dashboard/form";

type ApiProductStatus = "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK";

type ApiProduct = {
    id: string;
    name: string;
    category: string;
    price: number;
    discountPrice: number | null;
    stock: number;
    status: ApiProductStatus;
    vendor: {
        id: string;
        businessName: string;
        ownerName: string;
        phone: string;
        city: string;
        district: string;
        status: string;
    };
};

type SiblingProduct = {
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    status: ApiProductStatus;
};

const statusLabels: Record<ApiProductStatus, string> = {
    ACTIVE: "Active",
    LOW_STOCK: "Low Stock",
    OUT_OF_STOCK: "Out of Stock",
};

const statusOptions: { label: string; value: ApiProductStatus }[] = [
    { label: "Active", value: "ACTIVE" },
    { label: "Low Stock", value: "LOW_STOCK" },
    { label: "Out of Stock", value: "OUT_OF_STOCK" },
];

export default function ProductDetailPage() {
    const { checked } = useRequireRole(["SUPER_ADMIN"]);
    const router = useRouter();
    const params = useParams<{ id: string }>();

    const [product, setProduct] = useState<ApiProduct | null>(null);
    const [siblings, setSiblings] = useState<SiblingProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [editOpen, setEditOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [editErrors, setEditErrors] = useState<Record<string, string[]>>({});
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        if (!checked) return;

        let cancelled = false;

        (async () => {
            setIsLoading(true);
            setError(null);
            setNotFound(false);

            try {
                const res = await authFetch(`/api/products/${params.id}`);

                if (res.status === 404) {
                    if (!cancelled) setNotFound(true);
                    return;
                }

                const data = await res.json();

                if (!res.ok) {
                    if (!cancelled) setError(data.message ?? "Unable to load this product.");
                    return;
                }

                if (!cancelled) setProduct(data.product);

                const siblingsRes = await authFetch(
                    `/api/products?vendorId=${data.product.vendor.id}&excludeId=${data.product.id}`,
                );
                const siblingsData = await siblingsRes.json();
                if (!cancelled && siblingsRes.ok) setSiblings(siblingsData.products);
            } catch {
                if (!cancelled) setError("Unable to load this product. Please try again.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [checked, params.id, retryKey]);

    async function handleEditSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!product) return;

        setEditErrors({});
        const form = new FormData(event.currentTarget);
        const body: Record<string, string> = {};
        for (const key of ["name", "category", "price", "discountPrice", "stock", "status"]) {
            const value = form.get(key);
            if (typeof value === "string" && value !== "") body[key] = value;
        }

        setIsSaving(true);

        try {
            const res = await authFetch(`/api/products/${product.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const data = await res.json();

            if (!res.ok) {
                if (data.errors) setEditErrors(data.errors);
                toast.add({
                    title: "Could not update product",
                    description: data.message ?? "Please check the form and try again.",
                    type: "error",
                });
                return;
            }

            setProduct((prev) => (prev ? { ...prev, ...data.product } : data.product));
            setEditOpen(false);
            toast.add({ title: "Product updated", type: "success" });
        } catch {
            toast.add({
                title: "Something went wrong",
                description: "Please try again in a moment.",
                type: "error",
            });
        } finally {
            setIsSaving(false);
        }
    }

    async function handleDelete() {
        if (!product) return;
        setIsDeleting(true);

        try {
            const res = await authFetch(`/api/products/${product.id}`, { method: "DELETE" });

            if (!res.ok && res.status !== 204) {
                const data = await res.json().catch(() => ({}));
                toast.add({
                    title: "Could not delete product",
                    description: data.message ?? "Please try again.",
                    type: "error",
                });
                return;
            }

            toast.add({ title: "Product deleted", type: "success" });
            router.push("/products");
        } catch {
            toast.add({
                title: "Something went wrong",
                description: "Please try again in a moment.",
                type: "error",
            });
        } finally {
            setIsDeleting(false);
        }
    }

    if (!checked) return null;

    if (isLoading) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
            </div>
        );
    }

    if (notFound || (!product && !error)) {
        return (
            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
                <p className="text-lg font-semibold text-slate-900 dark:text-white">Product not found</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    This product doesn&apos;t exist or may have been removed.
                </p>
                <Button variant="outline" onClick={() => router.push("/products")} className="mt-2">
                    Back to Products
                </Button>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
                <p className="text-sm text-red-500">{error}</p>
                <Button variant="outline" onClick={() => setRetryKey((k) => k + 1)} className="mt-2">
                    Try Again
                </Button>
            </div>
        );
    }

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
                meta={`${product.id} · ${product.category} · Sold by ${product.vendor.businessName}`}
                badge={<StatusBadge status={statusLabels[product.status]} styles={productStatusStyles} />}
                actions={
                    <>
                        <Dialog open={editOpen} onOpenChange={setEditOpen}>
                            <DialogTrigger
                                render={
                                    <Button variant="outline" className="h-9 border-slate-200 dark:border-slate-700">
                                        <Pencil className="h-4 w-4" />
                                        Edit Product
                                    </Button>
                                }
                            />

                            <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Edit Product</DialogTitle>
                                </DialogHeader>

                                <form onSubmit={handleEditSubmit} className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="edit-name">Product Name</Label>
                                        <Input
                                            id="edit-name"
                                            name="name"
                                            defaultValue={product.name}
                                            required
                                            className={inputClass}
                                        />
                                        {editErrors.name?.[0] && (
                                            <p className="text-xs text-red-500">{editErrors.name[0]}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="edit-category">Category</Label>
                                        <Input
                                            id="edit-category"
                                            name="category"
                                            defaultValue={product.category}
                                            required
                                            className={inputClass}
                                        />
                                        {editErrors.category?.[0] && (
                                            <p className="text-xs text-red-500">{editErrors.category[0]}</p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="edit-price">Price (Rs.)</Label>
                                            <Input
                                                id="edit-price"
                                                name="price"
                                                type="number"
                                                min={0}
                                                defaultValue={product.price}
                                                required
                                                className={inputClass}
                                            />
                                            {editErrors.price?.[0] && (
                                                <p className="text-xs text-red-500">{editErrors.price[0]}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="edit-discount-price">Discount Price</Label>
                                            <Input
                                                id="edit-discount-price"
                                                name="discountPrice"
                                                type="number"
                                                min={0}
                                                defaultValue={product.discountPrice ?? ""}
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="edit-stock">Stock</Label>
                                            <Input
                                                id="edit-stock"
                                                name="stock"
                                                type="number"
                                                min={0}
                                                defaultValue={product.stock}
                                                required
                                                className={inputClass}
                                            />
                                            {editErrors.stock?.[0] && (
                                                <p className="text-xs text-red-500">{editErrors.stock[0]}</p>
                                            )}
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="edit-status">Status</Label>
                                            <Select name="status" defaultValue={product.status}>
                                                <SelectTrigger id="edit-status" className={selectTriggerClass}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {statusOptions.map((s) => (
                                                        <SelectItem key={s.value} value={s.value}>
                                                            {s.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <DialogFooter>
                                        <Button
                                            type="submit"
                                            disabled={isSaving}
                                            className="bg-brand-blue text-white hover:bg-brand-blue-hover"
                                        >
                                            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                                            Save Changes
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>

                        <ConfirmationDialog
                            trigger={
                                <Button variant="destructive" className="h-9" disabled={isDeleting}>
                                    {isDeleting ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Trash2 className="h-4 w-4" />
                                    )}
                                    Delete
                                </Button>
                            }
                            title="Delete this product?"
                            description={`"${product.name}" will be permanently removed. This can't be undone.`}
                            confirmLabel="Delete"
                            variant="destructive"
                            onConfirm={handleDelete}
                        />
                    </>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Price"
                    value={`Rs. ${product.price}`}
                    icon={Tag}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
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
                    value={product.vendor.businessName}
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
                            { label: "Price", value: `Rs. ${product.price}` },
                            {
                                label: "Discount Price",
                                value: product.discountPrice ? `Rs. ${product.discountPrice}` : "—",
                            },
                            { label: "Stock Quantity", value: product.stock },
                            {
                                label: "Status",
                                value: (
                                    <StatusBadge status={statusLabels[product.status]} styles={productStatusStyles} />
                                ),
                            },
                        ]}
                    />
                </DetailCard>

                <DetailCard title="Vendor" description="The store that lists this product." icon={Store}>
                    <DetailList
                        columns={1}
                        items={[
                            {
                                label: "Store",
                                value: product.vendor.businessName,
                                href: `/vendors/${product.vendor.id}`,
                            },
                            { label: "Owner", value: product.vendor.ownerName },
                            { label: "Phone", value: product.vendor.phone },
                            { label: "Location", value: `${product.vendor.city}, ${product.vendor.district}` },
                        ]}
                    />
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
                                <DetailLink href={`/products/${sibling.id}`}>{sibling.name}</DetailLink>
                            </DetailCell>
                            <DetailCell>{sibling.category}</DetailCell>
                            <DetailCell strong>Rs. {sibling.price}</DetailCell>
                            <DetailCell>{sibling.stock}</DetailCell>
                            <DetailCell>
                                <StatusBadge status={statusLabels[sibling.status]} styles={productStatusStyles} />
                            </DetailCell>
                        </DetailRow>
                    ))}
                </DetailTable>
            </DetailCard>
        </div>
    );
}
