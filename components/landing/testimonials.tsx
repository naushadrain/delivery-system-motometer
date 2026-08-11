import { Quote } from "lucide-react";

const testimonials = [
    {
        quote: "MOTOMETER has helped us simplify our delivery operations and give our customers much better visibility.",
        name: "Business Owner",
        role: "Kathmandu",
    },
    {
        quote: "The flexibility to pick up deliveries around my schedule while tracking my earnings in real time has made this real, dependable work.",
        name: "Rider Partner",
        role: "Lalitpur",
    },
    {
        quote: "Reliable tracking and clear delivery statuses mean fewer customer questions and a lot more confidence in our fulfillment process.",
        name: "E-commerce Manager",
        role: "Thamel",
    },
];

export function Testimonials() {
    return (
        <section className="bg-slate-50 dark:bg-[#0B1628]">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    What Our Partners Say
                </h2>

                <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400">
                    Placeholder testimonials &mdash; will be replaced with
                    verified partner feedback.
                </p>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {testimonials.map((testimonial) => (
                        <div
                            key={testimonial.name + testimonial.role}
                            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]"
                        >
                            <Quote className="h-6 w-6 text-slate-300 dark:text-slate-700" />

                            <p className="mt-4 text-sm leading-6 text-slate-700 dark:text-slate-200">
                                &ldquo;{testimonial.quote}&rdquo;
                            </p>

                            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {testimonial.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    {testimonial.role}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
