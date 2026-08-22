/**
 * Title block at the top of every vendor page.
 * `action` holds that page's primary buttons (Add Product, Export, ...).
 */
export function PageTitle({
    title,
    description,
    action,
}: {
    title: string;
    description: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            </div>

            {action}
        </div>
    );
}
