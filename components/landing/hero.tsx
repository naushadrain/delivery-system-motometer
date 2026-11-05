import Link from "next/link";
import { ArrowRight, MapPin, Package, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

export function Hero() {
    return (
        <section id="home" className="relative overflow-hidden bg-white dark:bg-[#07111F]">
            {/* Soft background glow, kept subtle per "no excessive gradients" */}
            <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#26D9F0]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#2A6CE7]/10 blur-3xl" />

            <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
                {/* Left */}
                <div>
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#2A6CE7] dark:border-slate-800 dark:bg-slate-900 dark:text-[#26D9F0]">
                        Delivery Management Platform
                    </span>

                    <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
                        Smarter Delivery.
                        <span className="block text-[#2A6CE7] dark:text-[#26D9F0]">
                            Faster Business.
                        </span>
                    </h1>

                    <p className="mt-5 text-lg font-medium text-slate-700 dark:text-slate-300">
                        Powering reliable and technology-driven delivery
                        solutions across Kathmandu and Nepal.
                    </p>

                    <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-400">
                        BAK Capitals Nepal connects businesses, riders and
                        customers through a smarter delivery management
                        platform designed for speed, transparency and
                        growth.
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <Button
                            size="lg"
                            className="h-11 bg-[#2A6CE7] px-6 font-semibold hover:bg-[#1F5AC9]"
                            render={<Link href="/login" />}
                        >
                            Get Started
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>

                        <Button
                            size="lg"
                            variant="outline"
                            className="h-11 border-slate-200 px-6 font-semibold dark:border-slate-700"
                            render={<a href="#solutions" />}
                        >
                            Explore Solutions
                        </Button>
                    </div>

                    <div className="mt-8 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <ShieldCheck className="h-4 w-4 text-[#2A6CE7] dark:text-[#26D9F0]" />
                        Built for Nepal &bull; Designed for Business
                    </div>
                </div>

                {/* Right - delivery visual */}
                <div className="relative">
                    <div className="relative rounded-3xl border border-dashed border-slate-200 bg-[radial-gradient(circle_at_1px_1px,theme(colors.slate.300)_1px,transparent_0)] bg-[size:20px_20px] p-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_1px_1px,theme(colors.slate.700)_1px,transparent_0)] sm:p-10">
                        <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#0B1628]">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Delivery in Progress
                                </p>

                                <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2A6CE7] dark:bg-blue-500/10 dark:text-[#26D9F0]">
                                    On the Way
                                </span>
                            </div>

                            <div className="mt-4 flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
                                    <Package className="h-5 w-5 text-[#2A6CE7]" />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                        Kathmandu Mart
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Baneshwor &rarr; Thamel
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                                <MapPin className="h-4 w-4 shrink-0 text-[#2A6CE7]" />
                                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
                                    Live route tracking &middot; map preview coming soon
                                </p>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#123A9C] to-[#26D9F0] text-[10px] font-bold text-white">
                                        AS
                                    </div>

                                    <div>
                                        <p className="text-xs font-medium text-slate-900 dark:text-white">
                                            Amit Sharma
                                        </p>
                                        <p className="text-[10px] text-slate-400">Rider</p>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <p className="text-[10px] text-slate-400">ETA</p>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                                        25 min
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
