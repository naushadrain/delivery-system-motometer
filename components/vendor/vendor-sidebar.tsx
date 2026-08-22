"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { vendorNavGroups } from "@/components/vendor/vendor-nav";
import { vendorProfile } from "@/lib/vendor-data";
import { clearStoredAuth } from "@/lib/auth-client";

interface VendorSidebarProps {
    collapsed: boolean;
    onToggle: () => void;
}

export function VendorSidebar({ collapsed, onToggle }: VendorSidebarProps) {
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } catch {
            // best-effort — still clear local state below
        }
        clearStoredAuth();
        toast.add({
            title: "Logged out",
            description: "You have been signed out of your vendor account.",
            type: "success",
        });
        router.push("/login");
    };

    return (
        <aside
            className={`hidden h-screen shrink-0 border-r border-slate-200 bg-white transition-all duration-300 dark:border-slate-800 dark:bg-[#0F172A] lg:flex lg:flex-col ${collapsed ? "w-[76px]" : "w-[264px]"
                }`}
        >
            {/* Logo */}
            <div
                className={`flex h-16 w-full items-center ${collapsed ? "justify-center" : "px-5"
                    }`}
            >
                <Link
                    href="/vendor/dashboard"
                    className="flex items-center gap-2"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#123A9C] via-[#2A6CE7] to-[#26D9F0] shadow-md">
                        <span className="text-lg font-black tracking-tight text-white">
                            M
                        </span>
                    </div>

                    {!collapsed && (
                        <div className="flex flex-col leading-none">
                            <span className="text-base font-extrabold tracking-tight text-[#123A9C] dark:text-white">
                                MOTOMETER
                            </span>
                            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em] text-[#2A6CE7] dark:text-[#26D9F0]">
                                Vendor Portal
                            </span>
                        </div>
                    )}
                </Link>
            </div>

            <Separator />

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-4">
                {vendorNavGroups.map((group, groupIndex) => (
                    <div key={group.label ?? `group-${groupIndex}`} className={groupIndex > 0 ? "mt-5" : ""}>
                        {!collapsed && group.label && (
                            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                {group.label}
                            </p>
                        )}

                        <nav className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;
                                const isActive =
                                    pathname === item.href ||
                                    pathname.startsWith(`${item.href}/`);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        title={collapsed ? item.title : undefined}
                                        className={`group flex h-10 items-center rounded-lg text-sm font-medium transition-all ${collapsed ? "justify-center" : "gap-3 px-3"
                                            } ${isActive
                                                ? "bg-[#2A6CE7] text-white shadow-sm shadow-blue-500/20"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-[#2A6CE7] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#26D9F0]"
                                            }`}
                                    >
                                        <Icon className="h-[18px] w-[18px] shrink-0" />
                                        {!collapsed && <span>{item.title}</span>}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                ))}
            </div>

            {/* Bottom */}
            <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                {!collapsed && (
                    <div className="mb-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Store Status
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400">
                            <span className="h-2 w-2 rounded-full bg-green-500" />
                            {vendorProfile.storeStatus}
                        </span>
                    </div>
                )}

                <Button
                    variant="ghost"
                    onClick={onToggle}
                    className={`w-full ${collapsed ? "justify-center" : "justify-between"}`}
                >
                    {!collapsed && (
                        <span className="text-xs text-slate-500">Collapse Menu</span>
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
                            className={`mt-1 w-full text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 ${collapsed ? "justify-center" : "justify-start gap-3"
                                }`}
                        >
                            <LogOut className="h-4 w-4" />
                            {!collapsed && <span>Logout</span>}
                        </Button>
                    }
                    title="Log out?"
                    description="You will be signed out of your MOTOMETER vendor account."
                    confirmLabel="Log out"
                    variant="destructive"
                    onConfirm={handleLogout}
                />
            </div>
        </aside>
    );
}
