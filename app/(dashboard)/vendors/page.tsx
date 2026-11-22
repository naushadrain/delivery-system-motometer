"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Loader2, Plus, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ListToolbar } from "@/components/dashboard/list-toolbar";
import { StatusBadge, vendorStatusStyles } from "@/components/dashboard/status-badge";
import { authFetch } from "@/lib/auth-client";
import { useRequireRole } from "@/lib/use-require-role";

type ApiVendorStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "REJECTED";

type ApiVendor = {
    id: string;
    businessName: string;
    ownerName: string;
    phone: string;
    city: string;
    district: string;
    status: ApiVendorStatus;
    createdAt: string;
    user: { email: string; isActive: boolean };
};

const statusOptions = ["Active", "Pending", "Suspended", "Rejected"];

const statusLabels: Record<ApiVendorStatus, string> = {
    PENDING: "Pending",
    ACTIVE: "Active",
    SUSPENDED: "Suspended",
    REJECTED: "Rejected",
};

export default function VendorsPage() {
    const { checked } = useRequireRole(["SUPER_ADMIN"]);

    const [vendors, setVendors] = useState<ApiVendor[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("All");

    useEffect(() => {
        if (!checked) return;

        let cancelled = false;

        (async () => {
            setIsLoading(true);
            setError(null);

            try {
                const res = await authFetch("/api/vendors");
                const data = await res.json();

                if (!res.ok) {
                    if (!cancelled) setError(data.message ?? "Unable to load vendors.");
                    return;
                }

                if (!cancelled) setVendors(data.vendors);
            } catch {
                if (!cancelled) setError("Unable to load vendors. Please try again.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [checked]);

    const total = vendors.length;
    const active = vendors.filter((v) => v.status === "ACTIVE").length;
    const pending = vendors.filter((v) => v.status === "PENDING").length;
    const suspended = vendors.filter((v) => v.status === "SUSPENDED").length;

    const filtered = useMemo(() => {
        return vendors
            .filter((v) => (status === "All" ? true : statusLabels[v.status] === status))
            .filter((v) =>
                search.trim() === ""
                    ? true
                    : `${v.businessName} ${v.ownerName} ${v.city} ${v.district}`
                          .toLowerCase()
                          .includes(search.toLowerCase())
            );
    }, [search, status, vendors]);

    if (!checked) return null;

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="Management"
                title="Vendors"
                subtitle="Manage vendor accounts, approvals and store details."
                actions={
                    <Button
                        className="bg-brand-blue hover:bg-brand-blue-hover"
                        render={<Link href="/vendors/add" />}
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Vendor
                    </Button>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Vendors"
                    value={String(total)}
                    icon={Store}
                    iconBg="bg-blue-50 dark:bg-blue-500/10"
                    iconColor="text-primary"
                />
                <StatCard
                    title="Active Vendors"
                    value={String(active)}
                    icon={Store}
                    iconBg="bg-green-50 dark:bg-green-500/10"
                    iconColor="text-green-600 dark:text-green-400"
                />
                <StatCard
                    title="Pending Approval"
                    value={String(pending)}
                    icon={Store}
                    iconBg="bg-amber-50 dark:bg-amber-500/10"
                    iconColor="text-amber-600 dark:text-amber-400"
                />
                <StatCard
                    title="Suspended"
                    value={String(suspended)}
                    icon={Store}
                    iconBg="bg-red-50 dark:bg-red-500/10"
                    iconColor="text-red-600 dark:text-red-400"
                />
            </div>

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-card">
                <CardContent className="space-y-4 pt-1">
                    <ListToolbar
                        search={search}
                        onSearchChange={setSearch}
                        searchPlaceholder="Search vendor, owner or location..."
                        filters={[
                            {
                                label: "Status",
                                value: status,
                                onChange: setStatus,
                                options: statusOptions,
                            },
                        ]}
                    />

                    <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Vendor Name</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 md:table-cell">Owner</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Phone</th>
                                    <th className="hidden px-4 py-3 text-left font-medium text-slate-500 lg:table-cell">Email</th>
                                    <th className="px-4 py-3 text-left font-medium text-slate-500">Location</th>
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
                                    filtered.map((vendor) => (
                                        <tr key={vendor.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{vendor.businessName}</td>
                                            <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 md:table-cell">{vendor.ownerName}</td>
                                            <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{vendor.phone}</td>
                                            <td className="hidden px-4 py-3 text-slate-500 lg:table-cell">{vendor.user.email}</td>
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                                                {vendor.city}, {vendor.district}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge status={statusLabels[vendor.status]} styles={vendorStatusStyles} />
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`View ${vendor.businessName}`}
                                                    render={<Link href={`/vendors/${vendor.id}`} />}
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}

                                {!isLoading && !error && filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                                            No vendors match your filters.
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
