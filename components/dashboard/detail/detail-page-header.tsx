import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Breadcrumb, type Crumb } from "@/components/dashboard/breadcrumb";

/**
 * Header for a record detail page: back button, breadcrumb, an optional
 * initials avatar, the record's title with its status badge beside it, a meta
 * line (id, dates) and right-aligned actions.
 */
export function DetailPageHeader({
    backHref,
    backLabel = "Back",
    breadcrumb,
    title,
    meta,
    initials,
    badge,
    actions,
}: {
    backHref: string;
    backLabel?: string;
    breadcrumb: Crumb[];
    title: string;
    /** Short line under the title — id, area, date. */
    meta: string;
    /** Two-letter avatar. Omit for records that aren't people or stores. */
    initials?: string;
    badge?: React.ReactNode;
    actions?: React.ReactNode;
}) {
    return (
        <div className="space-y-4">
            <Button
                variant="outline"
                size="sm"
                render={<Link href={backHref} />}
                className="h-8 border-slate-200 text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white"
            >
                <ArrowLeft className="h-4 w-4" />
                {backLabel}
            </Button>

            <Breadcrumb items={breadcrumb} />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                    {initials && (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-blue/10 text-sm font-bold text-primary dark:bg-brand-blue/15 dark:text-brand-sky">
                            {initials}
                        </span>
                    )}

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                {title}
                            </h1>

                            {badge}
                        </div>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {meta}
                        </p>
                    </div>
                </div>

                {actions && (
                    <div className="flex flex-wrap gap-2 sm:shrink-0">{actions}</div>
                )}
            </div>
        </div>
    );
}
