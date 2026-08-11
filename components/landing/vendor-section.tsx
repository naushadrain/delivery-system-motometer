import Link from "next/link";
import {
    CheckCircle2,
    Package,
    TrendingUp,
    Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const features = [
    "Create delivery requests",
    "Manage products",
    "Track deliveries",
    "Manage customers",
    "View order history",
    "Monitor delivery performance",
    "View reports",
];

const recentOrders = [
    { id: "#MT-2481", customer: "Sujata Rai", status: "Delivered" },
    { id: "#MT-2482", customer: "Bikash Thapa", status: "In Transit" },
    { id: "#MT-2483", customer: "Anish Gurung", status: "Pending" },
];

export function VendorSection() {
    return (
        <section id="for-vendors" className="bg-white dark:bg-[#07111F]">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
                {/* Left */}
                <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#2A6CE7] dark:text-[#26D9F0]">
                        For Vendors
                    </span>

                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                        Built for Businesses That Deliver
                    </h2>

                    <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-400">
                        Whether you run a local store, e-commerce business,
                        restaurant or growing enterprise, MOTOMETER helps you
                        manage deliveries without the operational headache.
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
                        Become a Vendor
                    </Button>
                </div>

                {/* Right - dashboard-style visual */}
                <div className="relative">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#111C2E]">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                            <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Kathmandu Mart
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Vendor Overview
                                </p>
                            </div>

                            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2A6CE7] dark:bg-blue-500/10 dark:text-[#26D9F0]">
                                Live
                            </span>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-3">
                            <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                                    <Package className="h-4 w-4 text-[#2A6CE7]" />
                                </div>
                                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                                    18
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                    Today&apos;s Orders
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                                    <Truck className="h-4 w-4 text-[#2A6CE7]" />
                                </div>
                                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                                    6
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                    Active Deliveries
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-500/10">
                                    <TrendingUp className="h-4 w-4 text-[#2A6CE7]" />
                                </div>
                                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                                    Rs 42k
                                </p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                    Revenue
                                </p>
                            </div>
                        </div>

                        <div className="mt-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Recent Orders
                            </p>

                            <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                                {recentOrders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="flex items-center justify-between py-2.5"
                                    >
                                        <div>
                                            <p className="text-xs font-medium text-slate-900 dark:text-white">
                                                {order.id}
                                            </p>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                {order.customer}
                                            </p>
                                        </div>

                                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                            {order.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
