import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export function DirectoryTablePanel({ className, ...props }: ComponentProps<"section">) {
    return <section className={cn("overflow-hidden rounded-xl border bg-card shadow-sm", className)} {...props} />;
}

export function DirectoryTable({ className, ...props }: ComponentProps<typeof Table>) {
    return (
        <Table
            className={cn(
                "[&>thead]:bg-muted/50 [&>thead]:text-left [&>thead]:text-muted-foreground",
                "[&>thead>tr>th]:px-4 [&>thead>tr>th]:py-2 [&>thead>tr>th]:font-medium",
                "[&>tbody]:divide-y [&>tbody>tr]:transition-colors [&>tbody>tr:nth-child(even):not(:hover)]:bg-muted/20 [&>tbody>tr:hover]:bg-muted/60",
                "[&>tbody>tr>td]:px-4 [&>tbody>tr>td]:py-3",
                className,
            )}
            {...props}
        />
    );
}

export function DirectoryTableToolbar({ controls, search, children }: {
    controls: ReactNode;
    search: ReactNode;
    children?: ReactNode;
}) {
    return (
        <div className="space-y-4 border-b p-4 sm:p-5">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex flex-wrap items-center gap-2">{controls}</div>
                <div className="relative min-w-0 xl:w-80">{search}</div>
            </div>
            {children}
        </div>
    );
}

export function DirectoryTablePagination({ label, page, pageCount, onPageChange, getPageHref, children }: {
    label: string;
    page: number;
    pageCount: number;
    children: ReactNode;
} & (
    | { onPageChange: (page: number) => void; getPageHref?: never }
    | { getPageHref: (page: number) => string; onPageChange?: never }
)) {
    const start = Math.max(1, Math.min(page - 2, pageCount - 4));
    const numbers = Array.from({ length: Math.min(pageCount, 5) }, (_, index) => start + index);

    function navigation(target: number, disabled = false) {
        if (disabled) return { type: "button" as const, disabled: true };
        if (getPageHref) return { render: <Link href={getPageHref(target)} prefetch={false} scroll={false} /> };
        return { type: "button" as const, onClick: () => onPageChange(target) };
    }

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3">
            <p aria-live="polite" className="text-xs text-muted-foreground">{children}</p>
            <nav aria-label={label} className="flex flex-wrap items-center gap-1">
                <Button variant="outline" size="sm" {...navigation(page - 1, page === 1)}>Previous</Button>
                {numbers.map((number) => (
                    <Button
                        key={number}
                        variant={number === page ? "default" : "outline"}
                        size="sm"
                        aria-label={`Page ${number}`}
                        aria-current={number === page ? "page" : undefined}
                        {...navigation(number)}
                    >
                        {number}
                    </Button>
                ))}
                <Button variant="outline" size="sm" {...navigation(page + 1, page === pageCount)}>Next</Button>
            </nav>
        </div>
    );
}
