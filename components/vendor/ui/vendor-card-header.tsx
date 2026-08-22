import { CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Header for a vendor panel: title, optional one-line subtitle, and an optional
 * action on the right (usually a "View all" link).
 */
export function VendorCardHeader({
    title,
    subtitle,
    action,
}: {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
}) {
    return (
        <CardHeader
            className={action ? "flex-row items-center justify-between" : undefined}
        >
            <div>
                <CardTitle>{title}</CardTitle>

                {subtitle && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        {subtitle}
                    </p>
                )}
            </div>

            {action}
        </CardHeader>
    );
}
