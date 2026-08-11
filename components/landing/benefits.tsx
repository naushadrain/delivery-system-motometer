import {
    BarChart3,
    Bike,
    Gauge,
    Smile,
    TrendingDown,
    Zap,
} from "lucide-react";

const benefits = [
    {
        icon: TrendingDown,
        title: "Reduce Operational Costs",
        description: "Cut wasted time and resources across delivery ops.",
    },
    {
        icon: Zap,
        title: "Improve Delivery Speed",
        description: "Get orders moving faster from pickup to drop-off.",
    },
    {
        icon: Smile,
        title: "Increase Customer Satisfaction",
        description: "Keep customers informed and confident in every order.",
    },
    {
        icon: BarChart3,
        title: "Improve Business Visibility",
        description: "See delivery performance clearly, in real time.",
    },
    {
        icon: Bike,
        title: "Manage Riders Efficiently",
        description: "Coordinate riders without the operational guesswork.",
    },
    {
        icon: Gauge,
        title: "Scale Your Delivery Operations",
        description: "Grow delivery volume without growing the chaos.",
    },
];

export function Benefits() {
    return (
        <section className="bg-slate-50 dark:bg-[#0B1628]">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Turn Delivery Into a Competitive Advantage
                </h2>

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {benefits.map((benefit) => (
                        <div
                            key={benefit.title}
                            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]"
                        >
                            <div className="flex items-center gap-4">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                    <benefit.icon className="h-5 w-5 text-[#2A6CE7] dark:text-[#26D9F0]" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                        {benefit.title}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        {benefit.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
