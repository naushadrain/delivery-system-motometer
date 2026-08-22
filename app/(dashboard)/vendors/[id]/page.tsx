"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    CheckCircle2,
    FileText,
    Image as ImageIcon,
    KeyRound,
    Loader2,
    Package,
    Store,
    XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { initialsOf } from "@/lib/mock-data";
import { authFetch } from "@/lib/auth-client";
import { useRequireRole } from "@/lib/use-require-role";
import { toast } from "@/components/ui/toast";

type ApiVendorStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "REJECTED";

type ApiVendor = {
    id: string;
    businessName: string;
    ownerName: string;
    phone: string;
    address: string;
    city: string;
    district: string;
    panVatNumber: string | null;
    businessRegistrationNo: string | null;
    storeName: string;
    storeAddress: string;
    openingTime: string | null;
    closingTime: string | null;
    status: ApiVendorStatus;
    logoUrl: string | null;
    createdAt: string;
    documents: { id: string; type: string; url: string }[];
    user: { email: string; isActive: boolean; createdAt: string };
    createdBy: { name: string; email: string } | null;
};

const statusLabels: Record<ApiVendorStatus, string> = {
    PENDING: "Pending",
    ACTIVE: "Active",
    SUSPENDED: "Suspended",
    REJECTED: "Rejected",
};

const documentTypeLabels: Record<string, string> = {
    PAN_VAT: "PAN / VAT Document",
    BUSINESS_REGISTRATION: "Business Registration",
    CITIZENSHIP_ID: "Citizenship / ID",
};

type ApiProductStatus = "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK";

type VendorProduct = {
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    status: ApiProductStatus;
};

const productStatusLabels: Record<ApiProductStatus, string> = {
    ACTIVE: "Active",
    LOW_STOCK: "Low Stock",
    OUT_OF_STOCK: "Out of Stock",
};

export default function VendorDetailPage() {
    const { checked } = useRequireRole(["SUPER_ADMIN"]);
    const router = useRouter();
    const params = useParams<{ id: string }>();

    const [vendor, setVendor] = useState<ApiVendor | null>(null);
    const [products, setProducts] = useState<VendorProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [updatingStatus, setUpdatingStatus] = useState<ApiVendorStatus | null>(null);

    useEffect(() => {
        if (!checked) return;

        let cancelled = false;

        (async () => {
            setIsLoading(true);
            setError(null);
            setNotFound(false);

            try {
                const res = await authFetch(`/api/vendors/${params.id}`);

                if (res.status === 404) {
                    if (!cancelled) setNotFound(true);
                    return;
                }

                const data = await res.json();

                if (!res.ok) {
                    if (!cancelled) setError(data.message ?? "Unable to load this vendor.");
                    return;
                }

                if (!cancelled) setVendor(data.vendor);

                const productsRes = await authFetch(`/api/products?vendorId=${data.vendor.id}`);
                const productsData = await productsRes.json();
                if (!cancelled && productsRes.ok) setProducts(productsData.products);
            } catch {
                if (!cancelled) setError("Unable to load this vendor. Please try again.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [checked, params.id]);

    async function changeStatus(nextStatus: ApiVendorStatus) {
        setUpdatingStatus(nextStatus);

        try {
            const res = await authFetch(`/api/vendors/${params.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: nextStatus }),
            });
            const data = await res.json();

            if (!res.ok) {
                toast.add({
                    title: "Could not update status",
                    description: data.message ?? "Please try again.",
                    type: "error",
                });
                return;
            }

            setVendor(data.vendor);
            toast.add({
                title: "Vendor status updated",
                description: `${data.vendor.businessName} is now ${statusLabels[data.vendor.status as ApiVendorStatus]}.`,
                type: "success",
            });
        } catch {
            toast.add({
                title: "Something went wrong",
                description: "Please try again in a moment.",
                type: "error",
            });
        } finally {
            setUpdatingStatus(null);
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

    if (notFound || (!vendor && !error)) {
        return (
            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
                <p className="text-lg font-semibold text-slate-900 dark:text-white">Vendor not found</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    This vendor doesn&apos;t exist or may have been removed.
                </p>
                <Button variant="outline" onClick={() => router.push("/vendors")} className="mt-2">
                    Back to Vendors
                </Button>
            </div>
        );
    }

    if (error || !vendor) {
        return (
            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
                <p className="text-sm text-red-500">{error}</p>
                <Button variant="outline" onClick={() => router.refresh()} className="mt-2">
                    Try Again
                </Button>
            </div>
        );
    }

    const statusActions: { label: string; status: ApiVendorStatus; icon: typeof CheckCircle2; variant: "default" | "destructive" | "outline" }[] =
        vendor.status === "PENDING"
            ? [
                  { label: "Approve", status: "ACTIVE", icon: CheckCircle2, variant: "default" },
                  { label: "Reject", status: "REJECTED", icon: XCircle, variant: "destructive" },
              ]
            : vendor.status === "ACTIVE"
              ? [{ label: "Suspend", status: "SUSPENDED", icon: XCircle, variant: "destructive" }]
              : vendor.status === "SUSPENDED"
                ? [{ label: "Reactivate", status: "ACTIVE", icon: CheckCircle2, variant: "default" }]
                : [{ label: "Reconsider", status: "PENDING", icon: CheckCircle2, variant: "outline" }];

    return (
        <div className="w-full space-y-6">
            <DetailPageHeader
                backHref="/vendors"
                backLabel="Back to Vendors"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Vendors", href: "/vendors" },
                    { label: vendor.businessName },
                ]}
                title={vendor.businessName}
                meta={`${vendor.id} · ${vendor.city}, ${vendor.district} · Owned by ${vendor.ownerName}`}
                initials={initialsOf(vendor.businessName)}
                badge={<StatusBadge status={statusLabels[vendor.status]} styles={vendorStatusStyles} />}
                actions={statusActions.map(({ label, status, icon: Icon, variant }) => (
                    <Button
                        key={status}
                        variant={variant}
                        disabled={updatingStatus !== null}
                        onClick={() => changeStatus(status)}
                        className="h-9"
                    >
                        {updatingStatus === status ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Icon className="h-4 w-4" />
                        )}
                        {label}
                    </Button>
                ))}
            />

            <DetailCard
                title="Business Information"
                description="Registration details captured when this vendor was onboarded."
                icon={Store}
            >
                <DetailList
                    columns={3}
                    items={[
                        { label: "Business Name", value: vendor.businessName },
                        { label: "Owner Name", value: vendor.ownerName },
                        { label: "Phone", value: vendor.phone },
                        { label: "Address", value: vendor.address },
                        { label: "City", value: vendor.city },
                        { label: "District", value: vendor.district },
                        { label: "PAN / VAT Number", value: vendor.panVatNumber ?? "—" },
                        { label: "Business Registration No.", value: vendor.businessRegistrationNo ?? "—" },
                        {
                            label: "Status",
                            value: <StatusBadge status={statusLabels[vendor.status]} styles={vendorStatusStyles} />,
                        },
                    ]}
                />
            </DetailCard>

            <DetailCard
                title="Store Details"
                description="How the store appears to customers, and its operating hours."
                icon={Store}
            >
                <DetailList
                    columns={3}
                    items={[
                        { label: "Store Name", value: vendor.storeName },
                        { label: "Store Address", value: vendor.storeAddress },
                        {
                            label: "Hours",
                            value:
                                vendor.openingTime && vendor.closingTime
                                    ? `${vendor.openingTime} – ${vendor.closingTime}`
                                    : "—",
                        },
                    ]}
                />
            </DetailCard>

            <DetailCard
                title="Account"
                description="Login and provenance for this vendor's account."
                icon={KeyRound}
            >
                <DetailList
                    columns={3}
                    items={[
                        { label: "Email", value: vendor.user.email },
                        { label: "Account Active", value: vendor.user.isActive ? "Yes" : "No" },
                        {
                            label: "Registered",
                            value: new Date(vendor.createdAt).toLocaleDateString(undefined, {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                            }),
                        },
                        {
                            label: "Created By",
                            value: vendor.createdBy ? `${vendor.createdBy.name} (admin)` : "Self-registered",
                        },
                    ]}
                />
            </DetailCard>

            <DetailCard
                title="Logo & Documents"
                description="Files uploaded during onboarding, stored on Cloudinary."
                icon={ImageIcon}
            >
                <div className="space-y-4">
                    {vendor.logoUrl && (
                        <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary asset, not a local/optimizable one */}
                            <img
                                src={vendor.logoUrl}
                                alt={`${vendor.businessName} logo`}
                                className="h-14 w-14 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                            />
                            <a
                                href={vendor.logoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-[#2A6CE7] transition-colors hover:underline dark:text-[#6BA5FF]"
                            >
                                View full-size logo
                            </a>
                        </div>
                    )}

                    <DetailTable
                        head={["Document", "Link"]}
                        isEmpty={vendor.documents.length === 0}
                        emptyLabel="No documents uploaded."
                    >
                        {vendor.documents.map((doc) => (
                            <DetailRow key={doc.id}>
                                <DetailCell strong>
                                    <span className="inline-flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-slate-400" />
                                        {documentTypeLabels[doc.type] ?? doc.type}
                                    </span>
                                </DetailCell>
                                <DetailCell>
                                    <a
                                        href={doc.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-medium text-[#2A6CE7] transition-colors hover:underline dark:text-[#6BA5FF]"
                                    >
                                        View document
                                    </a>
                                </DetailCell>
                            </DetailRow>
                        ))}
                    </DetailTable>
                </div>
            </DetailCard>

            <DetailCard
                title="Products"
                description="Everything this vendor currently lists on the storefront."
                icon={Package}
                actions={
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-8 border-slate-200 dark:border-slate-700"
                        render={<Link href="/products/add" />}
                    >
                        Add Product
                    </Button>
                }
            >
                <DetailTable
                    head={["Product", "Category", "Price", "Stock", "Status"]}
                    isEmpty={products.length === 0}
                    emptyLabel="This vendor has no products yet."
                >
                    {products.map((product) => (
                        <DetailRow key={product.id}>
                            <DetailCell>
                                <DetailLink href={`/products/${product.id}`}>{product.name}</DetailLink>
                            </DetailCell>
                            <DetailCell>{product.category}</DetailCell>
                            <DetailCell strong>Rs. {product.price}</DetailCell>
                            <DetailCell>{product.stock}</DetailCell>
                            <DetailCell>
                                <StatusBadge status={productStatusLabels[product.status]} styles={productStatusStyles} />
                            </DetailCell>
                        </DetailRow>
                    ))}
                </DetailTable>
            </DetailCard>
        </div>
    );
}
