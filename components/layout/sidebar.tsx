"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { menuItems, managementItems } from "@/components/layout/nav-items";
import { clearStoredAuth } from "@/lib/auth-client";

interface SidebarProps {
    collapsed: boolean;
    onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();

    async function handleLogout() {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } catch {
            // best-effort — still clear local state below
        }
        clearStoredAuth();
        toast.add({
            title: "Logged out",
            description: "You have been signed out.",
            type: "success",
        });
        router.push("/login");
    }

    return (
        <aside
            className={`hidden h-full shrink-0 border-r border-slate-200 bg-white transition-all duration-300 dark:border-slate-800 dark:bg-sidebar lg:flex lg:flex-col ${collapsed ? "w-[76px]" : "w-[260px]"
                }`}
        >
            {/* Logo */}
            <div
                className={`flex h-16 w-full items-center ${collapsed ? "justify-center" : "px-5"
                    }`}
            >
                <Link href="/dashboard">
                    <BrandLogo className={collapsed ? "h-10 w-auto" : "h-12 w-auto"} />
                </Link>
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
                                        ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm shadow-blue-500/20"
                                        : "text-slate-600 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:text-slate-300"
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
                                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                                        : "text-slate-600 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:text-slate-300"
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

                <ConfirmationDialog
                    trigger={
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
                    }
                    title="Log out?"
                    description="You will be signed out of your BAK admin account."
                    confirmLabel="Log out"
                    variant="destructive"
                    onConfirm={handleLogout}
                />
            </div>
        </aside>
    );
}
