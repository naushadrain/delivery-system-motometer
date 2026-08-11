import Link from "next/link";
import { Bell, CheckCircle2, MapPin, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";

const features = [
    "Delivery assignments",
    "Pickup and destination details",
    "Delivery status updates",
    "Vehicle information",
    "Earnings tracking",
    "Delivery history",
    "Notifications",
];

export function RiderSection() {
    return (
        <section id="for-riders" className="bg-slate-50 dark:bg-[#0B1628]">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
                {/* Visual - left on desktop */}
                <div className="relative lg:order-1">
                    <div className="mx-auto w-full max-w-70 rounded-[2rem] border-4 border-slate-900 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-[#111C2E]">
                        <div className="rounded-[1.4rem] bg-slate-50 p-4 dark:bg-[#0B1628]">
                            <div className="flex items-center justify-between">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                    Active Delivery
                                </p>
                                <Bell className="h-3.5 w-3.5 text-slate-400" />
                            </div>

                            <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#111C2E]">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                        Order #MT-2481
                                    </p>
                                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#2A6CE7] dark:bg-blue-500/10 dark:text-[#26D9F0]">
                                        On the Way
                                    </span>
                                </div>

                                <div className="mt-3 space-y-2">
                                    <div className="flex items-start gap-2">
                                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6CE7]" />
                                        <div>
                                            <p className="text-[9px] uppercase tracking-wide text-slate-400">
                                                Pickup
                                            </p>
                                            <p className="text-[11px] text-slate-700 dark:text-slate-300">
                                                Baneshwor
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-2">
                                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#26D9F0]" />
                                        <div>
                                            <p className="text-[9px] uppercase tracking-wide text-slate-400">
                                                Destination
                                            </p>
                                            <p className="text-[11px] text-slate-700 dark:text-slate-300">
                                                Thamel
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#123A9C] p-3">
                                <div className="flex items-center gap-2">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10">
                                        <Wallet className="h-3.5 w-3.5 text-white" />
                                    </div>
                                    <p className="text-[10px] font-medium text-blue-100">
                                        Today&apos;s Earnings
                                    </p>
                                </div>
                                <p className="text-sm font-bold text-white">
                                    Rs 1,850
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Text - right on desktop */}
                <div className="lg:order-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#2A6CE7] dark:text-[#26D9F0]">
                        For Riders
                    </span>

                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                        Empowering Nepal&apos;s Delivery Riders
                    </h2>

                    <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400">
                        Give riders the tools they need to manage deliveries,
                        navigate efficiently and stay connected with
                        businesses.
                    </p>

                    <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                        {features.map((feature) => (
                            <li
                                key={feature}
                                className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                            >
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2A6CE7]" />
                                {feature}
                            </li>
                        ))}
                    </ul>

                    <Button
                        size="lg"
                        className="mt-8 h-11 bg-[#2A6CE7] px-6 font-semibold hover:bg-[#1F5AC9]"
                        render={<Link href="/login" />}
                    >
                        Join as a Rider
                    </Button>
                </div>
            </div>
        </section>
    );
}
