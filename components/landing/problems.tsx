import {
    AlertTriangle,
    ClipboardList,
    EyeOff,
    Gauge,
    MessageCircleOff,
    Users,
    Wifi,
} from "lucide-react";

const problems = [
    {
        icon: AlertTriangle,
        title: "Unreliable delivery partners",
    },
    {
        icon: Wifi,
        title: "No real-time tracking",
    },
    {
        icon: ClipboardList,
        title: "Manual delivery coordination",
    },
    {
        icon: MessageCircleOff,
        title: "Poor communication",
    },
    {
        icon: Users,
        title: "Difficult rider management",
    },
    {
        icon: EyeOff,
        title: "Lack of delivery visibility",
    },
    {
        icon: Gauge,
        title: "Operational inefficiency",
    },
];

export function Problems() {
    return (
        <section className="bg-slate-50 dark:bg-[#0B1628]">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="mx-auto max-w-2xl text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Delivery Shouldn&apos;t Be Complicated.
                </h2>

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {problems.map((problem) => (
                        <div
                            key={problem.title}
                            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]"
                        >
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                <problem.icon className="h-5 w-5 text-[#2A6CE7] dark:text-[#26D9F0]" />
                            </div>

                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                {problem.title}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
