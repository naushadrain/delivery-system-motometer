"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DirectoryTable, DirectoryTablePagination, DirectoryTablePanel, DirectoryTableToolbar } from "@/components/ui/directory-table";
import { Input } from "@/components/ui/input";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { NativeSelect } from "@/components/vendor/ui/form-field";
import { VendorStatus } from "@/components/vendor/ui/vendor-status";
import { formatNpr } from "@/lib/vendor-data";
import { ALL_STATUSES, matchesQuery, matchesStatus, statusOptions } from "@/lib/vendor-filters";

type Column = { title: string; format?: "currency" | "status" | "kg" };
type Row = { id: string; values: (string | number)[] };
const pageSizes = ["5", "10", "20", "50", "All"];
const collator = new Intl.Collator("en-NP", { numeric: true, sensitivity: "base" });

export function VendorDirectoryTable({ title, columns, rows, emptyMessage, initialQuery = "", initialStatus = ALL_STATUSES }: {
    title: string;
    columns: Column[];
    rows: Row[];
    emptyMessage: string;
    initialQuery?: string;
    initialStatus?: string;
}) {
    const [query, setQuery] = useState(initialQuery);
    const [size, setSize] = useState("10");
    const [requestedPage, setPage] = useState(1);
    const [sort, setSort] = useState<{ index: number; descending: boolean } | null>(null);
    const statusIndex = columns.findIndex(({ format }) => format === "status");
    const statuses = statusIndex === -1 ? [] : statusOptions(rows, ({ values }) => String(values[statusIndex]));
    const [status, setStatus] = useState(statuses.includes(initialStatus) ? initialStatus : ALL_STATUSES);
    const matching = rows.filter(({ values }) => matchesQuery(query, ...values) && matchesStatus(status, String(values[statusIndex])));
    if (sort) {
        matching.sort((first, second) => {
            const a = first.values[sort.index];
            const b = second.values[sort.index];
            const comparison = typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a), String(b));
            return sort.descending ? -comparison : comparison;
        });
    }
    const pageSize = size === "All" ? Math.max(1, matching.length) : Number(size);
    const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));
    const page = Math.min(requestedPage, pageCount);
    const start = (page - 1) * pageSize;
    const visible = matching.slice(start, start + pageSize);

    return (
        <DirectoryTablePanel aria-label={title}>
            <DirectoryTableToolbar
                controls={
                    <>
                        <label className="flex items-center gap-2 text-sm text-muted-foreground">
                            Rows per page
                            <NativeSelect value={size} options={pageSizes}
                                onChange={(event) => { setSize(event.target.value); setPage(1); }} />
                        </label>
                        {statusIndex !== -1 && <NativeSelect aria-label="Filter by status" value={status} options={[ALL_STATUSES, ...statuses]}
                            onChange={(event) => { setStatus(event.target.value); setPage(1); }} />}
                    </>
                }
                search={
                    <>
                        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input aria-label={`Search ${title.toLowerCase()}`} type="search" placeholder="Search table" className="pl-9" value={query}
                            onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                    </>
                }
            />
            <DirectoryTable aria-label={title}>
                <TableHeader>
                    <TableRow>
                        <TableHead scope="col" className="w-12 text-right"><span aria-hidden="true">#</span><span className="sr-only">Row number</span></TableHead>
                        {columns.map(({ title }, index) => {
                            const order = sort?.index === index ? sort.descending ? "descending" : "ascending" : undefined;
                            const Icon = order === "descending" ? ArrowDown : order === "ascending" ? ArrowUp : ArrowUpDown;
                            return (
                                <TableHead key={title} scope="col" aria-sort={order}>
                                    <Button type="button" size="sm" variant="ghost" className="-ml-2"
                                        aria-label={`Sort by ${title} ${order === "ascending" ? "descending" : "ascending"}`}
                                        onClick={() => { setSort({ index, descending: order === "ascending" }); setPage(1); }}>
                                        {title}<Icon aria-hidden="true" className={order ? "text-primary" : "opacity-60"} />
                                    </Button>
                                </TableHead>
                            );
                        })}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {visible.length ? visible.map(({ id, values }, rowIndex) => (
                        <TableRow key={id}>
                            <TableCell className="text-right tabular-nums text-muted-foreground">{start + rowIndex + 1}</TableCell>
                            {columns.map(({ title, format }, index) => {
                                const value = values[index];
                                return <TableCell key={title} className={typeof value === "number" ? "tabular-nums" : undefined}>
                                    {format === "status" ? <VendorStatus value={String(value)} /> : formatCell(value, format)}
                                </TableCell>;
                            })}
                        </TableRow>
                    )) : <TableRow>
                        <TableCell colSpan={columns.length + 1} className="py-10 text-center text-sm text-muted-foreground">
                            {rows.length ? "No rows match your search." : emptyMessage}
                        </TableCell>
                    </TableRow>}
                </TableBody>
            </DirectoryTable>
            <DirectoryTablePagination label={`${title} pagination`} page={page} pageCount={pageCount} onPageChange={setPage}>
                {matching.length ? `Showing ${start + 1}–${start + visible.length} of ${matching.length} rows` : "0 rows"}
            </DirectoryTablePagination>
        </DirectoryTablePanel>
    );
}

function formatCell(value: string | number, format?: Column["format"]) {
    if (typeof value === "string") return value;
    if (format === "currency") return formatNpr(value);
    return value.toLocaleString("en-IN") + (format === "kg" ? " kg" : "");
}
