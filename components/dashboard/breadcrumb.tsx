import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface Crumb {
    label: string;
    /** Omit on the current page — it renders as plain text. */
    href?: string;
}

/** Breadcrumb trail shared by the create and detail page headers. */
export function Breadcrumb({ items }: { items: Crumb[] }) {
    return (
        <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-400 dark:text-slate-500"
        >
            {items.map((crumb, index) => (
                <span key={crumb.label} className="flex items-center gap-1.5">
                    {index > 0 && <ChevronRight className="h-3 w-3" />}

                    {crumb.href ? (
                        <Link
                            href={crumb.href}
                            className="transition-colors hover:text-primary dark:hover:text-brand-cyan"
                        >
                            {crumb.label}
                        </Link>
                    ) : (
                        <span className="text-primary dark:text-brand-cyan">
                            {crumb.label}
                        </span>
                    )}
                </span>
            ))}
        </nav>
    );
}
