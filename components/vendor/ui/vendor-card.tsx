import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * A `Card` pre-set with the vendor portal surface colours.
 *
 * Every vendor panel renders through this so the dark-mode surface lives in one
 * place instead of being repeated on ~30 separate cards.
 */
export function VendorCard({
    className,
    ...props
}: React.ComponentProps<typeof Card>) {
    return (
        <Card
            className={cn(
                "border-slate-200 dark:border-slate-800 dark:bg-[#111C2E]",
                className
            )}
            {...props}
        />
    );
}
