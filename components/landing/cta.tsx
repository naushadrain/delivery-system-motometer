import Link from "next/link";

import { Button } from "@/components/ui/button";

export function Cta() {
    return (
        <section className="relative overflow-hidden bg-brand-navy">
            {/* Subtle decorative glow, kept restrained per brand guidance */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-112 w-md -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-cyan/10 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Ready to Deliver Better?
                </h2>

                <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-blue-100">
                    Join the growing network of businesses and delivery
                    partners building a smarter delivery ecosystem in Nepal.
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                    <Button
                        size="lg"
                        className="h-11 bg-white px-6 font-semibold text-brand-navy hover:bg-blue-50"
                        render={<Link href="/login" />}
                    >
                        Get Started
                    </Button>

                    <Button
                        size="lg"
                        variant="outline"
                        className="h-11 border-white/30 bg-transparent px-6 font-semibold text-white hover:bg-white/10"
                        render={<a href="#contact" />}
                    >
                        Talk to Our Team
                    </Button>
                </div>
            </div>
        </section>
    );
}
