import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * Brand-coloured link to a single record — the first cell of most vendor
 * tables (order id, product name, delivery id, customer name).
 */
export function EntityLink({
    href,
    children,
    className,
}: {
    href: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <Link
            href={href}
            className={cn("font-semibold text-[#2A6CE7]", className)}
        >
            {children}
        </Link>
    );
}
