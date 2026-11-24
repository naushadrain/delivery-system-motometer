"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight, ListFilter, Plus, RefreshCw, Search, Truck } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { DirectoryTable, DirectoryTablePagination, DirectoryTablePanel, DirectoryTableToolbar } from "@/components/ui/directory-table";
import { Input } from "@/components/ui/input";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { NativeSelect, VendorStatus } from "@/components/vendor/ui";
import { exportTable, type TableExportFormat } from "@/lib/table-export";
import { deliveryStatusLabels, deliveryVehicleLabel, formatDeliveryDate, type VendorDelivery } from "@/lib/vendor-delivery-data";
import { formatNpr } from "@/lib/vendor-data";
import { ALL_STATUSES, matchesQuery } from "@/lib/vendor-filters";

const columns = [
    { key: "orderNumber", title: "Order ID" },
    { key: "customer", title: "Customer" },
    { key: "pickup", title: "Pickup" },
    { key: "destination", title: "Destination" },
    { key: "vehicle", title: "Vehicle" },
    { key: "status", title: "Status" },
    { key: "fee", title: "Delivery fee" },
    { key: "requestedAt", title: "Requested" },
] as const;

type ColumnKey = (typeof columns)[number]["key"];
type ColumnFilters = Partial<Record<ColumnKey, string>>;

const columnOptions: Partial<Record<ColumnKey, string[]>> = {
    status: Object.values(deliveryStatusLabels),
    vehicle: ["Bike", "Van", deliveryVehicleLabel(null)],
};
const pageSizes = ["5", "10", "20", "50", "100", "All"];
const collator = new Intl.Collator("en-NP", { numeric: true, sensitivity: "base" });
const exportOptions = [
    { format: "copy", label: "Copy" },
    { format: "csv", label: "CSV" },
    { format: "excel", label: "Excel" },
    { format: "pdf", label: "PDF" },
] as const;

export function DeliveriesPage({ deliveries, initialQuery, initialStatus }: {
    deliveries: VendorDelivery[] | null;
    initialQuery: string;
    initialStatus: string;
}) {
    const router = useRouter();
    const [refreshing, startRefresh] = useTransition();
    const [query, setQuery] = useState(initialQuery);
    const [filters, setFilters] = useState<ColumnFilters>(() => {
        const status = initialStatus === "On the Way" ? deliveryStatusLabels.OUT_FOR_DELIVERY : initialStatus;
        return status !== ALL_STATUSES && columnOptions.status?.includes(status) ? { status } : {};
    });
    const [sort, setSort] = useState<{ key: ColumnKey; descending: boolean }>({ key: "requestedAt", descending: true });
    const [requestedPage, setPage] = useState(1);
    const [pageSize, setPageSize] = useState("10");
    const [exporting, setExporting] = useState(false);
    const [exportMessage, setExportMessage] = useState("");
    const [showColumnFilters, setShowColumnFilters] = useState(false);

    const rows = useMemo(() => (deliveries ?? []).map((delivery) => ({
        delivery,
        values: {
            orderNumber: delivery.orderNumber,
            customer: delivery.customer,
            pickup: delivery.pickup,
            destination: delivery.destination ?? "Not specified",
            vehicle: deliveryVehicleLabel(delivery.vehicle),
            status: deliveryStatusLabels[delivery.status],
            fee: formatNpr(delivery.fee),
            requestedAt: formatDeliveryDate(delivery.requestedAt),
        },
    })), [deliveries]);

    const results = rows.filter(({ delivery, values }) =>
        matchesQuery(query, ...Object.values(values), delivery.customerPhone) &&
        columns.every(({ key }) => {
            const value = filters[key];
            if (!value) return true;
            return columnOptions[key] ? values[key] === value : matchesQuery(value, values[key]);
        }),
    );
    results.sort((first, second) => {
        const { key, descending } = sort;
        let comparison: number;
        if (key === "requestedAt") {
            comparison = first.delivery.requestedAt.localeCompare(second.delivery.requestedAt);
        } else if (key === "fee") {
            comparison = first.delivery.fee - second.delivery.fee;
        } else {
            comparison = collator.compare(first.values[key], second.values[key]);
        }
        return comparison * (descending ? -1 : 1);
    });
    const hasFilters = Boolean(query.trim() || Object.values(filters).some((value) => value.trim()));
    const rowsPerPage = pageSize === "All" ? Math.max(results.length, 1) : Number(pageSize);
    const pageCount = Math.max(1, Math.ceil(results.length / rowsPerPage));
    const page = Math.min(requestedPage, pageCount);
    const start = (page - 1) * rowsPerPage;
    const visibleRows = results.slice(start, start + rowsPerPage);
    const countByStatus = new Map<string, number>();
    for (const { values } of rows) {
        countByStatus.set(values.status, (countByStatus.get(values.status) ?? 0) + 1);
    }
    const metrics = [
        { label: "Total deliveries", value: rows.length },
        ...(["PENDING", "READY", "OUT_FOR_DELIVERY", "DELIVERED"] as const).map((status) => ({
            label: deliveryStatusLabels[status],
            value: countByStatus.get(deliveryStatusLabels[status]) ?? 0,
        })),
    ];

    function updateFilter(key: ColumnKey, value: string) {
        setFilters((previous) => ({ ...previous, [key]: value }));
        setPage(1);
    }

    async function exportResults(format: TableExportFormat) {
        setExporting(true);
        setExportMessage("");
        try {
            await exportTable(format, {
                title: "Deliveries",
                filename: "deliveries",
                headers: [...columns.map(({ title }) => title), "Customer phone"],
                rows: results.map(({ delivery, values }) => [
                    ...columns.map(({ key }) => values[key]),
                    delivery.customerPhone,
                ]),
            });
            setExportMessage(format === "copy" ? "Delivery rows copied." : "Download started.");
        } catch {
            setExportMessage(format === "copy" ? "Could not copy delivery rows." : "Could not export deliveries.");
        } finally {
            setExporting(false);
        }
    }

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-semibold tracking-tight">Deliveries</h2>
                    <p className="mt-1 text-sm text-muted-foreground">View and manage orders that require delivery.</p>
                </div>
                <Button render={<Link href="/vendor/orders/create" />}>
                    <Plus aria-hidden="true" />
                    Create delivery order
                </Button>
            </header>

            {deliveries && (
                <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                    {metrics.map(({ label, value }) => (
                        <div key={label} className="relative rounded-xl border bg-card px-5 py-4 shadow-sm">
                            <Truck aria-hidden="true" className="absolute right-4 top-4 size-4 text-primary" />
                            <dt className="pr-5 text-sm font-medium text-muted-foreground">{label}</dt>
                            <dd className="mt-2 text-3xl font-semibold tabular-nums">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}

            <DirectoryTablePanel aria-label="Delivery directory">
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
                            {exportOptions.map(({ format, label }) => (
                                <Button key={format} variant="outline" size="sm" disabled={exporting || !results.length} onClick={() => void exportResults(format)}>
                                    {label}
                                </Button>
                            ))}
                            <Button variant="outline" size="sm" onClick={() => startRefresh(() => router.refresh())} disabled={refreshing}>
                                <RefreshCw aria-hidden="true" className={refreshing ? "motion-safe:animate-spin" : undefined} />
                                Refresh
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                aria-expanded={showColumnFilters}
                                aria-controls="delivery-column-filters"
                                onClick={() => setShowColumnFilters((show) => !show)}
                            >
                                <ListFilter aria-hidden="true" />
                                Column filters
                            </Button>
                        </>
                    }
                    search={
                        <>
                            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                type="search"
                                aria-label="Search deliveries"
                                placeholder="Search deliveries"
                                value={query}
                                onChange={(event) => { setQuery(event.target.value); setPage(1); }}
                                className="pl-9"
                            />
                        </>
                    }
                >
                    <div role="group" aria-label="Filter by delivery status" className="flex flex-wrap gap-2">
                        {["", ...Object.values(deliveryStatusLabels)].map((status) => {
                            const active = (filters.status ?? "") === status;
                            return (
                                <Button
                                    key={status}
                                    size="sm"
                                    variant={active ? "default" : "outline"}
                                    aria-pressed={active}
                                    onClick={() => updateFilter("status", status)}
                                >
                                    {status || "All deliveries"}
                                    <span className="ml-1 tabular-nums opacity-75">
                                        {status ? (countByStatus.get(status) ?? 0) : rows.length}
                                    </span>
                                </Button>
                            );
                        })}
                        {hasFilters && (
                            <Button size="sm" variant="ghost" onClick={() => { setQuery(""); setFilters({}); setPage(1); }}>
                                Clear filters
                            </Button>
                        )}
                    </div>
                    {exportMessage && <p role="status" className="text-xs text-muted-foreground">{exportMessage}</p>}
                </DirectoryTableToolbar>

                {deliveries === null ? (
                    <p role="alert" className="p-8 text-center text-sm text-destructive">
                        Deliveries could not be loaded. Select Refresh to try again.
                    </p>
                ) : (
                    <>
                        <DirectoryTable aria-label="Vendor deliveries" className="min-w-[1050px]">
                            <TableHeader>
                                <TableRow>
                                    <TableHead scope="col" className="w-12 text-right">#</TableHead>
                                    {columns.map(({ key, title }) => {
                                        const active = sort.key === key;
                                        const Icon = active ? (sort.descending ? ArrowDown : ArrowUp) : ArrowUpDown;
                                        return (
                                            <TableHead
                                                key={key}
                                                scope="col"
                                                aria-sort={active ? (sort.descending ? "descending" : "ascending") : undefined}
                                            >
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="-ml-2 whitespace-nowrap"
                                                    onClick={() => {
                                                        setSort((previous) => ({ key, descending: previous.key === key && !previous.descending }));
                                                        setPage(1);
                                                    }}
                                                >
                                                    {title}
                                                    <Icon aria-hidden="true" className={active ? "text-primary" : "opacity-60"} />
                                                </Button>
                                            </TableHead>
                                        );
                                    })}
                                    <TableHead scope="col"><span className="sr-only">Details</span></TableHead>
                                </TableRow>
                                <TableRow id="delivery-column-filters" aria-label="Filter columns" hidden={!showColumnFilters}>
                                    <TableCell />
                                    {columns.map(({ key, title }) => (
                                        <TableCell key={key} className="min-w-28 px-4 py-2">
                                            {columnOptions[key] ? (
                                                <NativeSelect
                                                    aria-label={`Filter by ${title.toLowerCase()}`}
                                                    value={filters[key] ?? ""}
                                                    onChange={(event) => updateFilter(key, event.target.value)}
                                                    className="w-full px-2 text-xs"
                                                >
                                                    <option value="">All</option>
                                                    {columnOptions[key].map((value) => <option key={value}>{value}</option>)}
                                                </NativeSelect>
                                            ) : (
                                                <Input
                                                    type="search"
                                                    aria-label={`Filter by ${title.toLowerCase()}`}
                                                    placeholder="Filter"
                                                    value={filters[key] ?? ""}
                                                    onChange={(event) => updateFilter(key, event.target.value)}
                                                    className="min-w-0 text-xs"
                                                />
                                            )}
                                        </TableCell>
                                    ))}
                                    <TableCell />
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visibleRows.map(({ delivery, values }, index) => (
                                    <TableRow key={delivery.orderNumber}>
                                        <TableCell className="text-right tabular-nums text-muted-foreground">{start + index + 1}</TableCell>
                                        <TableCell>
                                            <Link className="font-semibold hover:underline" href={`/vendor/deliveries/${encodeURIComponent(delivery.orderNumber)}`}>
                                                {values.orderNumber}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            {values.customer}
                                            <p className="text-xs text-muted-foreground">{delivery.customerPhone}</p>
                                        </TableCell>
                                        <TableCell className="min-w-40 max-w-60 whitespace-normal text-muted-foreground">{values.pickup}</TableCell>
                                        <TableCell className="min-w-40 max-w-60 whitespace-normal text-muted-foreground">{values.destination}</TableCell>
                                        <TableCell className="text-muted-foreground">{values.vehicle}</TableCell>
                                        <TableCell><VendorStatus value={values.status} /></TableCell>
                                        <TableCell className="tabular-nums text-muted-foreground">{values.fee}</TableCell>
                                        <TableCell className="text-muted-foreground">{values.requestedAt}</TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`View ${values.orderNumber}`}
                                                render={<Link href={`/vendor/deliveries/${encodeURIComponent(delivery.orderNumber)}`} />}
                                            >
                                                <ArrowUpRight aria-hidden="true" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {!visibleRows.length && (
                                    <TableRow>
                                        <TableCell colSpan={columns.length + 2}>
                                            <div className="grid justify-items-center gap-3 py-9 text-center">
                                                <Truck aria-hidden="true" className="size-7 text-muted-foreground" />
                                                <p className="text-sm font-medium">{rows.length ? "No deliveries match these filters" : "No deliveries yet"}</p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </DirectoryTable>

                        {results.length > 0 && (
                            <DirectoryTablePagination label="Delivery table pagination" page={page} pageCount={pageCount} onPageChange={setPage}>
                                Showing {start + 1}–{start + visibleRows.length} of {results.length} {results.length === 1 ? "delivery" : "deliveries"}
                            </DirectoryTablePagination>
                        )}
                    </>
                )}
            </DirectoryTablePanel>
        </div>
    );
}
