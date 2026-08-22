import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Breadcrumb, type Crumb } from "@/components/dashboard/breadcrumb";

export { type Crumb };

/**
 * Compact header for a create/edit page: back button, breadcrumb trail, title
 * and a one-line subtitle.
 */
export function FormPageHeader({
    backHref,
    backLabel = "Back",
    breadcrumb,
    title,
    subtitle,
}: {
    backHref: string;
    backLabel?: string;
    breadcrumb: Crumb[];
    title: string;
    subtitle: string;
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

            <div>
                <Breadcrumb items={breadcrumb} />

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                    {title}
                </h1>

                <p className="mt-1.5 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
                    {subtitle}
                </p>
            </div>
        </div>
    );
}
