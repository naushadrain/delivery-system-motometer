import Link from "next/link";
import { type LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Card wrapper for one block of a detail page — same skin as the form
 * sections, so create and detail pages read as one system.
 */
export function DetailCard({
    title,
    description,
    icon: Icon,
    actions,
    className,
    children,
}: {
    title: string;
    description?: string;
    icon?: LucideIcon;
    actions?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <Card
            className={cn(
                "gap-0 rounded-xl border border-slate-200 bg-white shadow-sm ring-0 [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)] dark:border-slate-800 dark:bg-[#111C2E]",
                className
            )}
        >
            <CardHeader className="border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        {Icon && (
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2A6CE7]/10 text-[#2A6CE7] dark:bg-[#2A6CE7]/15 dark:text-[#6BA5FF]">
                                <Icon className="h-[18px] w-[18px]" />
                            </span>
                        )}

                        <div className="min-w-0">
                            <CardTitle className="text-[15px] font-semibold text-slate-900 dark:text-white">
                                {title}
                            </CardTitle>

                            {description && (
                                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    {description}
                                </p>
                            )}
                        </div>
                    </div>

                    {actions && <div className="shrink-0">{actions}</div>}
                </div>
            </CardHeader>

            <CardContent className="pt-(--card-spacing)">{children}</CardContent>
        </Card>
    );
}

export interface DetailItem {
    label: string;
    value: React.ReactNode;
    /** Turns the value into a link to the related record. */
    href?: string;
}

const columnClasses: Record<1 | 2 | 3, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3",
};

/** Muted label over a strong value, laid out on a responsive grid. */
export function DetailList({
    items,
    columns = 2,
    className,
}: {
    items: DetailItem[];
    columns?: 1 | 2 | 3;
    className?: string;
}) {
    return (
        <dl className={cn("grid gap-5", columnClasses[columns], className)}>
            {items.map((item) => (
                <div key={item.label} className="min-w-0">
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {item.label}
                    </dt>

                    <dd className="mt-1.5 truncate text-sm font-medium text-slate-900 dark:text-white">
                        {item.href ? (
                            <Link
                                href={item.href}
                                className="text-[#2A6CE7] transition-colors hover:underline dark:text-[#6BA5FF]"
                            >
                                {item.value}
                            </Link>
                        ) : (
                            item.value
                        )}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
