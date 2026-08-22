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
                            className="transition-colors hover:text-[#2A6CE7] dark:hover:text-[#26D9F0]"
                        >
                            {crumb.label}
                        </Link>
                    ) : (
                        <span className="text-[#2A6CE7] dark:text-[#26D9F0]">
                            {crumb.label}
                        </span>
                    )}
                </span>
            ))}
        </nav>
    );
}
