import { CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { VendorCard } from "./vendor-card";

/** Edge-to-edge card wrapper for a full-width table. */
export function TableCard({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <VendorCard className={cn("overflow-hidden", className)}>
            <CardContent className="p-0">{children}</CardContent>
        </VendorCard>
    );
}
