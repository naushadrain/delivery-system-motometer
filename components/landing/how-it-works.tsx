const steps = [
    {
        number: "01",
        title: "Vendor Creates Order",
        description:
            "Businesses submit delivery requests with pickup and destination details.",
    },
    {
        number: "02",
        title: "Smart Assignment",
        description:
            "Available riders and vehicles can be assigned to the delivery.",
    },
    {
        number: "03",
        title: "Live Delivery",
        description:
            "Riders deliver packages while the business can track progress.",
    },
    {
        number: "04",
        title: "Successful Delivery",
        description:
            "Customers receive their package and delivery status is updated.",
    },
];

export function HowItWorks() {
    return (
        <section id="how-it-works" className="bg-slate-50 dark:bg-brand-panel">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    How MOTOMETER Works
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-7 text-slate-600 dark:text-slate-400">
                    A simple, guided flow that takes a delivery from request
                    to doorstep.
                </p>

                <div className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
                    {/* Desktop connecting line */}
                    <div className="pointer-events-none absolute left-0 right-0 top-6 hidden h-px bg-slate-200 dark:bg-slate-800 md:block" />

                    {steps.map((step, index) => (
                        <div key={step.number} className="relative flex gap-4 md:flex-col md:gap-0 md:text-center">
                            {/* Mobile connecting line */}
                            {index < steps.length - 1 && (
                                <div className="absolute left-6 top-12 h-[calc(100%+2.5rem)] w-px bg-slate-200 dark:bg-slate-800 md:hidden" />
                            )}

                            <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-blue font-bold text-white md:mx-auto">
                                {step.number}
                            </div>

                            <div className="md:mt-5">
                                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                    {step.title}
                                </h3>
                                <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
