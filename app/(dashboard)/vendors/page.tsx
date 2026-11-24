"use client";

import { useState } from "react";
import Link from "next/link";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight, CheckCircle2, Clock, Plus, RefreshCw, Search, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { DirectoryTable, DirectoryTablePagination, DirectoryTablePanel, DirectoryTableToolbar } from "@/components/ui/directory-table";
import { StatusBadge, vendorStatusStyles } from "@/components/dashboard/status-badge";
import { authFetch } from "@/lib/auth-client";
import { useRequireRole } from "@/lib/use-require-role";
import { exportVendors, type VendorExportFormat } from "./vendor-export";

const statusLabels = {
  ACTIVE: "Active",
  PENDING: "Pending",
  SUSPENDED: "Suspended",
  REJECTED: "Rejected",
} as const;

type VendorStatus = keyof typeof statusLabels;
type Vendor = {
  id: string;
  businessName: string;
  logoUrl: string | null;
  ownerName: string;
  phone: string;
  city: string;
  district: string;
  status: VendorStatus;
  user: { email: string };
};

const statuses = Object.keys(statusLabels) as VendorStatus[];
const pageSizes = ["5", "10", "20", "50", "100", "All"] as const;
const columns = [
  { label: "Business", value: (vendor: Vendor) => vendor.businessName },
  { label: "Owner", value: (vendor: Vendor) => vendor.ownerName },
  { label: "Email", value: (vendor: Vendor) => vendor.user.email },
  { label: "Phone", value: (vendor: Vendor) => vendor.phone },
  { label: "Location", value: (vendor: Vendor) => `${vendor.city}, ${vendor.district}` },
  { label: "Status", value: (vendor: Vendor) => statusLabels[vendor.status] },
];
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

async function fetchVendors(signal: AbortSignal): Promise<Vendor[]> {
  const response = await authFetch("/api/vendors?view=directory", { signal, cache: "no-store" });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? "Unable to load vendors.");
  }

  const { vendors } = await response.json() as { vendors: Vendor[] };
  return vendors;
}

export default function VendorsPage() {
  const { user, checked } = useRequireRole(["SUPER_ADMIN"]);

  return checked && user ? <VendorDirectory key={user.id} /> : null;
}

function VendorDirectory() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <VendorList />
    </QueryClientProvider>
  );
}

function VendorList() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<VendorStatus | "all">("all");
  const [pageSize, setPageSize] = useState<string>("10");
  const [requestedPage, setPage] = useState(1);
  const [sort, setSort] = useState<{ column: number; descending: boolean } | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ["vendors"],
    queryFn: ({ signal }) => fetchVendors(signal),
    retry: false,
    refetchInterval: 3_000,
  });

  const vendors = data ?? [];
  const counts = { ACTIVE: 0, PENDING: 0, SUSPENDED: 0, REJECTED: 0 };
  for (const vendor of vendors) counts[vendor.status] += 1;

  const term = search.trim().toLowerCase();
  const phoneTerm = /^[\d\s()+.-]+$/.test(term) ? term.replace(/\D/g, "") : "";
  const results = vendors.filter((vendor) =>
    (status === "all" || vendor.status === status) &&
    (vendor.businessName.toLowerCase().includes(term) ||
      vendor.user.email.toLowerCase().includes(term) ||
      (phoneTerm !== "" && vendor.phone.replace(/\D/g, "").includes(phoneTerm))),
  );
  if (sort) {
    const { value } = columns[sort.column];
    results.sort((first, second) => collator.compare(value(first), value(second)) * (sort.descending ? -1 : 1));
  }

  const rowsPerPage = pageSize === "All" ? Math.max(results.length, 1) : Number(pageSize);
  const pageCount = Math.max(1, Math.ceil(results.length / rowsPerPage));
  const page = Math.min(requestedPage, pageCount);
  const start = (page - 1) * rowsPerPage;
  const visibleRows = results.slice(start, start + rowsPerPage);

  const summary = [
    { label: "Total vendors", count: vendors.length, icon: Store, tone: "text-primary" },
    { label: "Active vendors", count: counts.ACTIVE, icon: CheckCircle2, tone: "text-emerald-600 dark:text-emerald-400" },
    { label: "Pending approval", count: counts.PENDING, icon: Clock, tone: "text-amber-700 dark:text-amber-400" },
  ];

  async function exportResults(format: VendorExportFormat) {
    setExporting(true);
    setExportMessage("");
    const rows = results.map((vendor, index) => [
      String(index + 1), vendor.businessName, vendor.ownerName, vendor.user.email,
      vendor.phone, `${vendor.city}, ${vendor.district}`, statusLabels[vendor.status],
    ]);

    try {
      await exportVendors(format, rows);
      setExportMessage(format === "copy" ? "Vendor rows copied." : "Download started.");
    } catch {
      setExportMessage(format === "copy" ? "Could not copy vendor rows." : "Could not export vendor rows.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Vendors</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review applications and manage vendor accounts.</p>
        </div>
        <Button render={<Link href="/vendors/add" />}>
          <Plus aria-hidden="true" />
          Add vendor
        </Button>
      </header>

      <dl className="grid gap-3 sm:grid-cols-3">
        {summary.map(({ label, count, icon: Icon, tone }) => (
          <div key={label} className="relative rounded-xl border bg-card px-5 py-4 shadow-sm">
            <Icon aria-hidden="true" className={`absolute right-5 top-5 size-5 ${tone}`} />
            <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-2 text-3xl font-semibold tabular-nums">{data ? count : "—"}</dd>
          </div>
        ))}
      </dl>

      <DirectoryTablePanel aria-label="Vendor directory">
        <DirectoryTableToolbar
          controls={
            <>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Rows
                <select
                  className="h-8 rounded-md border bg-background px-2 text-foreground"
                  value={pageSize}
                  onChange={(event) => { setPageSize(event.target.value); setPage(1); }}
                >
                  {pageSizes.map((size) => <option key={size}>{size}</option>)}
                </select>
              </label>
              {([["copy", "Copy"], ["csv", "CSV"], ["excel", "Excel"], ["pdf", "PDF"]] as const).map(([format, label]) => (
                <Button key={format} variant="outline" size="sm" disabled={exporting || results.length === 0} onClick={() => void exportResults(format)}>
                  {label}
                </Button>
              ))}
              <Button variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>
                <RefreshCw aria-hidden="true" className={isFetching ? "animate-spin" : undefined} />
                Refresh
              </Button>
            </>
          }
          search={
            <>
              <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                aria-label="Search vendors"
                placeholder="Search by vendor name, email, or phone number"
                value={search}
                onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                className="pl-9"
              />
            </>
          }
        >
          <div role="group" aria-label="Filter by vendor status" className="flex flex-wrap gap-2">
            {(["all", ...statuses] as const).map((value) => (
              <Button
                key={value}
                size="sm"
                variant={status === value ? "default" : "outline"}
                aria-pressed={status === value}
                onClick={() => { setStatus(value); setPage(1); }}
              >
                {value === "all" ? "All vendors" : statusLabels[value]}
                {data && <span className="ml-1 tabular-nums opacity-75">{value === "all" ? vendors.length : counts[value]}</span>}
              </Button>
            ))}
          </div>
          {exportMessage && <p role="status" className="text-xs text-muted-foreground">{exportMessage}</p>}
        </DirectoryTableToolbar>

        {isPending && <p role="status" className="p-10 text-center text-sm text-muted-foreground">Loading vendors…</p>}

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 text-sm text-destructive">
            <p>{error.message}</p>
            <Button variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching}>Try again</Button>
          </div>
        )}

        {data && (results.length === 0 ? (
          <div className="grid justify-items-center gap-3 px-5 py-12 text-center">
            <Store aria-hidden="true" className="size-7 text-muted-foreground" />
            <p className="text-sm font-medium">{vendors.length === 0 ? "No vendors yet" : "No vendors match your search"}</p>
            {vendors.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => { setSearch(""); setStatus("all"); setPage(1); }}>
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <>
              <DirectoryTable className="min-w-[760px]">
                <thead>
                  <tr>
                    <th scope="col" className="w-12 px-4 py-3 text-right font-medium">#</th>
                    {columns.map(({ label }, column) => {
                      const direction = sort?.column === column
                        ? sort.descending ? "descending" : "ascending"
                        : undefined;
                      const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown;

                      return (
                        <th key={label} scope="col" aria-sort={direction} className="px-4 py-2 font-medium">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="-ml-2 whitespace-nowrap"
                            onClick={() => {
                              setSort({ column, descending: direction === "ascending" });
                              setPage(1);
                            }}
                          >
                            {label}
                            <Icon aria-hidden="true" className={direction ? "text-primary" : "opacity-60"} />
                          </Button>
                        </th>
                      );
                    })}
                    <th scope="col" className="px-4 py-3 text-right font-medium"><span className="sr-only">Details</span></th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((vendor, index) => (
                    <tr key={vendor.id}>
                      <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">{start + index + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="size-9 rounded-lg" aria-hidden="true">
                            {vendor.logoUrl && <AvatarImage src={vendor.logoUrl} alt="" className="rounded-lg" />}
                            <AvatarFallback className="rounded-lg bg-primary/10 font-semibold text-primary">
                              {vendor.businessName.trim().slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <Link href={`/vendors/${vendor.id}`} className="block font-semibold hover:underline">{vendor.businessName}</Link>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{vendor.ownerName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{vendor.user.email}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{vendor.phone}</td>
                      <td className="px-4 py-3 text-muted-foreground">{vendor.city}, {vendor.district}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={statusLabels[vendor.status]} styles={vendorStatusStyles} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="icon" aria-label={`View ${vendor.businessName}`} render={<Link href={`/vendors/${vendor.id}`} />}>
                          <ArrowUpRight aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </DirectoryTable>
            <DirectoryTablePagination label="Vendor table pagination" page={page} pageCount={pageCount} onPageChange={setPage}>
              Showing {start + 1}–{start + visibleRows.length} of {results.length} vendors
            </DirectoryTablePagination>
          </>
        ))}
      </DirectoryTablePanel>
    </div>
  );
}
