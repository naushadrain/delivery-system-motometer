/**
 * Label-over-value pair used across the vendor detail pages.
 *
 * `emphasis` picks which half carries the weight:
 *  - "label" (default) — bold label, plain value ("Pickup: / Baneshwor")
 *  - "value"           — muted label, bold value ("Price / Rs. 850")
 */
export function DetailField({
    label,
    children,
    emphasis = "label",
    className,
}: {
    label: string;
    children: React.ReactNode;
    emphasis?: "label" | "value";
    className?: string;
}) {
    return (
        <p className={className}>
            {emphasis === "label" ? (
                <b>{label}</b>
            ) : (
                <span className="text-muted-foreground">{label}</span>
            )}
            <br />
            {emphasis === "value" ? <b>{children}</b> : children}
        </p>
    );
}
