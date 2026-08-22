"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { menuItems, managementItems } from "@/components/layout/nav-items";
import { clearStoredAuth, getStoredAuth } from "@/lib/auth-client";

interface MobileSidebarProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function MobileSidebar({ open, onOpenChange }: MobileSidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const user = getStoredAuth()?.user;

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
        onOpenChange(false);
        router.push("/login");
    }

    return (
        <div
            className={`fixed inset-0 z-50 lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
            aria-hidden={!open}
        >
            <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => onOpenChange(false)}
                className={`absolute inset-0 bg-slate-950/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
            />

            <aside
                id="admin-mobile-navigation"
                aria-label="Admin navigation"
                className={`absolute inset-y-0 left-0 flex w-[280px] flex-col bg-white shadow-2xl transition-transform duration-200 dark:bg-[#0F172A] ${open ? "translate-x-0" : "-translate-x-full"}`}
            >
                <div className="relative border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#123A9C] via-[#2A6CE7] to-[#26D9F0]">
                            <span className="text-base font-black text-white">M</span>
                        </span>
                        <span className="flex flex-col leading-none">
                            <span className="text-sm font-extrabold tracking-tight text-[#123A9C] dark:text-white">
                                MOTOMETER
                            </span>
                            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.28em] text-[#2A6CE7] dark:text-[#26D9F0]">
                                Nepal
                            </span>
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label="Close menu"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-3 pb-4">
                    <div className="mt-2">
                        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Main Menu
                        </p>

                        <nav className="space-y-1">
                            {menuItems.map((item) => {
                                const Icon = item.icon;
                                const isActive =
                                    pathname === item.href || pathname.startsWith(`${item.href}/`);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => onOpenChange(false)}
                                        className={`group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all ${
                                            isActive
                                                ? "bg-[#2A6CE7] text-white"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-[#2A6CE7] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#26D9F0]"
                                        }`}
                                    >
                                        <Icon className="h-[18px] w-[18px] shrink-0" />
                                        <span>{item.title}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="mt-5">
                        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Management
                        </p>

                        <nav className="space-y-1">
                            {managementItems.map((item) => {
                                const Icon = item.icon;
                                const isActive =
                                    pathname === item.href || pathname.startsWith(`${item.href}/`);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => onOpenChange(false)}
                                        className={`group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all ${
                                            isActive
                                                ? "bg-[#2A6CE7] text-white"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-[#2A6CE7] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#26D9F0]"
                                        }`}
                                    >
                                        <Icon className="h-[18px] w-[18px] shrink-0" />
                                        <span>{item.title}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                    {user && (
                        <>
                            <div className="mb-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2A6CE7] text-xs font-semibold text-white">
                                    {user.name
                                        .split(" ")
                                        .filter(Boolean)
                                        .slice(0, 2)
                                        .map((part) => part[0]?.toUpperCase())
                                        .join("")}
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        {user.name}
                                    </p>
                                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                        {user.email}
                                    </p>
                                </div>
                            </div>
                            <Separator className="my-2" />
                        </>
                    )}

                    <ConfirmationDialog
                        trigger={
                            <Button
                                variant="ghost"
                                className="w-full justify-start gap-3 text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>Logout</span>
                            </Button>
                        }
                        title="Log out?"
                        description="You will be signed out of your MOTOMETER admin account."
                        confirmLabel="Log out"
                        variant="destructive"
                        onConfirm={handleLogout}
                    />
                </div>
            </aside>
        </div>
    );
}
