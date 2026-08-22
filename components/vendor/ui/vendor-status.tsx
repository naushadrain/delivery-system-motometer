import { Badge } from "@/components/ui/badge";

/**
 * The vendor status vocabulary, grouped by tone. Orders, deliveries, products,
 * riders, vehicles and payments all draw their labels from these groups.
 */
const STATUS_TONES: Record<"positive" | "warning" | "danger", string[]> = {
    positive: ["Delivered", "Paid", "Active", "Available", "Open"],
    warning: ["Pending", "Processing", "Ready", "Assigned"],
    danger: ["Cancelled", "Offline", "Out of Stock"],
};

const TONE_CLASSES = {
    positive:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    warning:
        "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    danger: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
    neutral: "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300",
};

/** Anything not listed in `STATUS_TONES` falls back to the neutral tone. */
export function statusClass(status: string): string {
    if (STATUS_TONES.positive.includes(status)) return TONE_CLASSES.positive;
    if (STATUS_TONES.warning.includes(status)) return TONE_CLASSES.warning;
    if (STATUS_TONES.danger.includes(status)) return TONE_CLASSES.danger;
    return TONE_CLASSES.neutral;
}

/** Coloured status pill, e.g. `<VendorStatus value={order.status} />`. */
export function VendorStatus({ value }: { value: string }) {
    return <Badge className={statusClass(value)}>{value}</Badge>;
}
