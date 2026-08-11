import { ArrowRight, BarChart3, Bike, MapPin, Package, Store, Truck } from "lucide-react";

const solutions = [
    {
        icon: Package,
        title: "Smart Delivery Management",
        description: "Coordinate every delivery from one central dashboard.",
    },
    {
        icon: MapPin,
        title: "Real-Time Delivery Tracking",
        description: "Follow every order from pickup to drop-off as it happens.",
    },
    {
        icon: Store,
        title: "Vendor Management",
        description: "Onboard and manage business partners with ease.",
    },
    {
        icon: Bike,
        title: "Rider Management",
        description: "Organize riders, assignments and availability in one place.",
    },
    {
        icon: Truck,
        title: "Vehicle Management",
        description: "Keep track of vehicles powering your delivery fleet.",
    },
    {
        icon: BarChart3,
        title: "Analytics & Reports",
        description: "Turn delivery data into clear, actionable insight.",
    },
];

export function Solutions() {
    return (
        <section id="solutions" className="bg-white dark:bg-[#07111F]">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="mx-auto max-w-2xl text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    One Platform. Complete Delivery Control.
                </h2>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {solutions.map((solution) => (
                        <div
                            key={solution.title}
                            className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-[#111C2E]"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                <solution.icon className="h-6 w-6 text-[#2A6CE7] dark:text-[#26D9F0]" />
                            </div>

                            <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                                {solution.title}
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                {solution.description}
                            </p>

                            <div className="mt-4 flex justify-end">
                                <ArrowRight className="h-4 w-4 text-[#2A6CE7] transition-transform group-hover:translate-x-1 dark:text-[#26D9F0]" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
