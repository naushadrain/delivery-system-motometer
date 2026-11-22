import { MapPin } from "lucide-react";

const serviceAreas = [
    "Kathmandu",
    "Lalitpur",
    "Bhaktapur",
    "Thamel",
    "New Road",
    "Baneshwor",
    "Koteshwor",
    "Kalanki",
    "Maharajgunj",
    "Patan",
];

export function NepalSection() {
    return (
        <section className="bg-white dark:bg-brand-night">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Built for Nepal. Starting with Kathmandu.
                </h2>

                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400">
                    Kathmandu Valley has unique traffic, road networks and
                    delivery challenges. MOTOMETER is designed with these
                    realities in mind.
                </p>

                <div className="relative mt-10 flex h-64 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-200 bg-[radial-gradient(circle_at_1px_1px,theme(colors.slate.300)_1px,transparent_0)] bg-[size:18px_18px] dark:border-slate-800 dark:bg-[radial-gradient(circle_at_1px_1px,theme(colors.slate.700)_1px,transparent_0)] sm:h-80">
                    <div className="flex flex-col items-center gap-2 text-slate-400 dark:text-slate-500">
                        <MapPin className="h-8 w-8" />
                        <p className="text-sm">Interactive map coming soon</p>
                    </div>
                </div>

                <div className="mt-8">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Service Areas
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                        {serviceAreas.map((area) => (
                            <span
                                key={area}
                                className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300"
                            >
                                {area}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
