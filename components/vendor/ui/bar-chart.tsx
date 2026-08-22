import { type ChartPoint } from "@/lib/vendor-data";
import { cn } from "@/lib/utils";

/**
 * Minimal CSS bar chart over `ChartPoint[]`.
 *
 * Bars are scaled against the largest value in the set, each column is labelled,
 * and the exact value is available on hover via `title` — so it stays readable
 * without pulling in a charting library.
 */
export function BarChart({
    points,
    className,
    barClassName,
    formatValue = (value) => String(value),
    showLabels = true,
}: {
    points: ChartPoint[];
    className?: string;
    barClassName?: string;
    formatValue?: (value: number) => string;
    showLabels?: boolean;
}) {
    const max = Math.max(...points.map((point) => point.value), 1);

    return (
        <div className={cn("flex items-stretch gap-2", className)}>
            {points.map((point) => (
                <div
                    key={point.label}
                    className="flex flex-1 flex-col items-center gap-1.5"
                >
                    <div className="flex w-full flex-1 items-end">
                        <div
                            title={`${point.label}: ${formatValue(point.value)}`}
                            style={{
                                height: `${Math.max((point.value / max) * 100, 4)}%`,
                            }}
                            className={cn(
                                "w-full rounded-t bg-[#2A6CE7] transition-colors hover:bg-[#1F5AC9]",
                                barClassName
                            )}
                        />
                    </div>

                    {showLabels && (
                        <span className="text-[10px] text-muted-foreground">
                            {point.label}
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
}
