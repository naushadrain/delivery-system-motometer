const stats = [
    { value: "10,000+", label: "Deliveries Managed" },
    { value: "500+", label: "Business Partners" },
    { value: "1,000+", label: "Delivery Partners" },
    { value: "98%", label: "Successful Deliveries" },
];

export function Stats() {
    return (
        <section className="bg-white dark:bg-brand-night">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
                    {stats.map((stat) => (
                        <div key={stat.label} className="text-center">
                            <p className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
                                {stat.value}
                            </p>
                            <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>

                <p className="mt-10 text-center text-xs text-slate-400">
                    Illustrative platform metrics &mdash; figures shown are
                    placeholders and will be updated with verified company
                    data.
                </p>
            </div>
        </section>
    );
}
