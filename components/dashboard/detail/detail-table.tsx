import Link from "next/link";

/** Table styled like the dashboard list tables, for related records. */
export function DetailTable({
    head,
    isEmpty = false,
    emptyLabel = "Nothing to show yet.",
    children,
}: {
    head: string[];
    isEmpty?: boolean;
    emptyLabel?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="overflow-x-auto rounded-xl border border-slate-100 dark:border-slate-800">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
                        {head.map((label) => (
                            <th
                                key={label}
                                className="px-4 py-3 text-left font-medium whitespace-nowrap text-slate-500"
                            >
                                {label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {isEmpty ? (
                        <tr>
                            <td
                                colSpan={head.length}
                                className="px-4 py-8 text-center text-sm text-slate-400"
                            >
                                {emptyLabel}
                            </td>
                        </tr>
                    ) : (
                        children
                    )}
                </tbody>
            </table>
        </div>
    );
}

/** Row + cell helpers so detail pages don't repeat the class strings. */
export function DetailRow({ children }: { children: React.ReactNode }) {
    return (
        <tr className="border-b border-slate-100 last:border-0 dark:border-slate-800">
            {children}
        </tr>
    );
}

export function DetailCell({
    strong = false,
    muted = false,
    className,
    children,
}: {
    strong?: boolean;
    muted?: boolean;
    className?: string;
    children: React.ReactNode;
}) {
    const tone = strong
        ? "font-medium text-slate-900 dark:text-white"
        : muted
          ? "text-slate-500"
          : "text-slate-600 dark:text-slate-300";

    return (
        <td className={`px-4 py-3 ${tone}${className ? ` ${className}` : ""}`}>
            {children}
        </td>
    );
}

/**
 * Brand-coloured link to a related record. Falls back to plain text when the
 * related row doesn't exist in the mock data.
 */
export function DetailLink({
    href,
    children,
}: {
    href?: string;
    children: React.ReactNode;
}) {
    if (!href) return <>{children}</>;

    return (
        <Link
            href={href}
            className="font-medium text-[#2A6CE7] transition-colors hover:underline dark:text-[#6BA5FF]"
        >
            {children}
        </Link>
    );
}
