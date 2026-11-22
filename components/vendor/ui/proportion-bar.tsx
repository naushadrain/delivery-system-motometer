/**
 * Label + count with a proportion bar underneath — turns a flat list of numbers
 * into something you can read at a glance.
 */
export function ProportionBar({
    label,
    value,
    max,
    barClassName = "bg-brand-blue",
}: {
    label: string;
    value: number;
    max: number;
    barClassName?: string;
}) {
    const percent = max > 0 ? Math.round((value / max) * 100) : 0;

    return (
        <div>
            <div className="flex items-center justify-between text-sm">
                <span>{label}</span>
                <span className="font-bold tabular-nums">{value}</span>
            </div>

            <div
                className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
                role="img"
                aria-label={`${label}: ${value} of ${max}`}
            >
                <div
                    className={`h-full rounded-full ${barClassName}`}
                    style={{ width: `${Math.max(percent, 2)}%` }}
                />
            </div>
        </div>
    );
}
