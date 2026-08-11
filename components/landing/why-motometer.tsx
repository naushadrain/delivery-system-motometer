import { Cpu, Eye, MapPin, ShieldCheck, TrendingUp, Zap } from "lucide-react";

const values = [
    {
        icon: ShieldCheck,
        title: "Reliable",
        description: "Dependable delivery operations built for everyday business.",
    },
    {
        icon: Eye,
        title: "Transparent",
        description: "Clear delivery status and operational visibility.",
    },
    {
        icon: Zap,
        title: "Fast",
        description: "Efficient rider and vehicle coordination.",
    },
    {
        icon: TrendingUp,
        title: "Scalable",
        description: "Designed to grow from small businesses to larger enterprises.",
    },
    {
        icon: Cpu,
        title: "Technology Driven",
        description: "Modern tools for smarter logistics management.",
    },
    {
        icon: MapPin,
        title: "Local Expertise",
        description: "Built around the realities of Nepal's delivery ecosystem.",
    },
];

export function WhyMotometer() {
    return (
        <section className="bg-white dark:bg-[#07111F]">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Why Businesses Choose MOTOMETER
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-7 text-slate-600 dark:text-slate-400">
                    Six reasons growing businesses trust MOTOMETER to run
                    their deliveries.
                </p>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {values.map((item) => (
                        <div
                            key={item.title}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                <item.icon className="h-6 w-6 text-[#2A6CE7] dark:text-[#26D9F0]" />
                            </div>

                            <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                                {item.title}
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
