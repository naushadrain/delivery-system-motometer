export function PageHeader({
    eyebrow,
    title,
    subtitle,
    actions,
}: {
    eyebrow: string;
    title: string;
    subtitle: string;
    actions?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
                <p className="text-sm font-medium text-[#2A6CE7] dark:text-[#26D9F0]">
                    {eyebrow}
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    {title}
                </h1>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {subtitle}
                </p>
            </div>

            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}
