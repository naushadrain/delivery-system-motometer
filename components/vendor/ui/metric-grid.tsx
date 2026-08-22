import { cn } from "@/lib/utils";
import { MetricCard, type MetricItem } from "./metric-card";

/**
 * The row of summary tiles that opens most vendor pages.
 *
 * `columns` replaces the default column classes outright (rather than being
 * merged into them), so a page can ask for 3 or 5 columns without the default
 * `lg:grid-cols-4` leaking through at large breakpoints.
 */
export function MetricGrid({
    items,
    columns = "grid-cols-2 lg:grid-cols-4",
    className,
}: {
    items: MetricItem[];
    columns?: string;
    className?: string;
}) {
    return (
        <div className={cn("grid gap-3", columns, className)}>
            {items.map((item) => (
                <MetricCard key={item.label} {...item} />
            ))}
        </div>
    );
}
