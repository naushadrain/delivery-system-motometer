"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Store,
    Bike,
    Truck,
    Package,
    ShoppingCart,
    MapPin,
    Users,
    Bell,
    BarChart3,
    Settings,
    ChevronLeft,
    ChevronRight,
    LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface SidebarProps {
    collapsed: boolean;
    onToggle: () => void;
}

const menuItems = [
    {
        title: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "Vendors",
        href: "/vendors",
        icon: Store,
    },
    {
        title: "Riders",
        href: "/riders",
        icon: Bike,
    },
    {
        title: "Vehicles",
        href: "/vehicles",
        icon: Truck,
    },
    {
        title: "Products",
        href: "/products",
        icon: Package,
    },
    {
        title: "Orders",
        href: "/orders",
        icon: ShoppingCart,
    },
    {
        title: "Deliveries",
        href: "/deliveries",
        icon: MapPin,
    },
    {
        title: "Customers",
        href: "/customers",
        icon: Users,
    },
];

const managementItems = [
    {
        title: "Notifications",
        href: "/notifications",
        icon: Bell,
    },
    {
        title: "Reports",
        href: "/reports",
        icon: BarChart3,
    },
    {
        title: "Settings",
        href: "/settings",
        icon: Settings,
    },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
    const pathname = usePathname();

    return (
        <aside
            className={`hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-all duration-300 dark:border-slate-800 dark:bg-[#0F172A] lg:flex lg:flex-col ${collapsed ? "w-[76px]" : "w-[260px]"
                }`}
        >
            {/* Logo */}
            <div
                className={`flex h-16 w-full items-center ${collapsed ? "justify-center" : "px-5"
                    }`}
            >
                {collapsed ? (
                    // Collapsed Logo
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#123A9C] via-[#2A6CE7] to-[#26D9F0] shadow-md">
                        <span className="text-lg font-black tracking-tight text-white">
                            M
                        </span>
                    </div>
                ) : (
                    // Full Logo
                    <div className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#123A9C] via-[#2A6CE7] to-[#26D9F0] shadow-md">
                            <span className="text-lg font-black text-white">
                                M
                            </span>
                        </div>

                        <div className="flex flex-col leading-none">
                            <span className="text-lg font-extrabold tracking-tight text-[#123A9C] dark:text-white">
                                MOTOMETER
                            </span>

                            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em] text-[#2A6CE7] dark:text-[#26D9F0]">
                                Nepal
                            </span>
                        </div>
                    </div>
                )}
            </div>

            <Separator />

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-5">

                {!collapsed && (
                    <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Main Menu
                    </p>
                )}

                <nav className="space-y-1">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        const isActive =
                            pathname === item.href ||
                            pathname.startsWith(`${item.href}/`);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={collapsed ? item.title : undefined}
                                className={`group flex h-11 items-center rounded-lg text-sm font-medium transition-all ${collapsed
                                        ? "justify-center"
                                        : "gap-3 px-3"
                                    } ${isActive
                                        ? "bg-[#2A6CE7] text-white shadow-sm shadow-blue-500/20"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-[#2A6CE7] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#26D9F0]"
                                    }`}
                            >
                                <Icon className="h-[18px] w-[18px] shrink-0" />

                                {!collapsed && (
                                    <span>{item.title}</span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="my-6">
                    <Separator />
                </div>

                {!collapsed && (
                    <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Management
                    </p>
                )}

                <nav className="space-y-1">
                    {managementItems.map((item) => {
                        const Icon = item.icon;

                        const isActive =
                            pathname === item.href ||
                            pathname.startsWith(`${item.href}/`);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={collapsed ? item.title : undefined}
                                className={`group flex h-11 items-center rounded-lg text-sm font-medium transition-all ${collapsed
                                        ? "justify-center"
                                        : "gap-3 px-3"
                                    } ${isActive
                                        ? "bg-[#2A6CE7] text-white"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-[#2A6CE7] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#26D9F0]"
                                    }`}
                            >
                                <Icon className="h-[18px] w-[18px] shrink-0" />

                                {!collapsed && (
                                    <span>{item.title}</span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom */}
            <div className="border-t border-slate-200 p-3 dark:border-slate-800">

                <Button
                    variant="ghost"
                    onClick={onToggle}
                    className={`w-full ${collapsed
                            ? "justify-center"
                            : "justify-between"
                        }`}
                >
                    {!collapsed && (
                        <span className="text-xs text-slate-500">
                            Collapse Menu
                        </span>
                    )}

                    {collapsed ? (
                        <ChevronRight className="h-4 w-4" />
                    ) : (
                        <ChevronLeft className="h-4 w-4" />
                    )}
                </Button>

                <Button
                    variant="ghost"
                    className={`mt-1 w-full text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 ${collapsed
                            ? "justify-center"
                            : "justify-start gap-3"
                        }`}
                >
                    <LogOut className="h-4 w-4" />

                    {!collapsed && <span>Logout</span>}
                </Button>
            </div>
        </aside>
    );
}