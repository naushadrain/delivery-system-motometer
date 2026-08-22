"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { vendorNavGroups } from "@/components/vendor/vendor-nav";
import { vendorProfile } from "@/lib/vendor-data";
import { clearStoredAuth } from "@/lib/auth-client";

interface VendorMobileSidebarProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function VendorMobileSidebar({
    open,
    onOpenChange,
}: VendorMobileSidebarProps) {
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
        onOpenChange(false);
        router.push("/login");
    };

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
                id="vendor-mobile-navigation"
                aria-label="Vendor navigation"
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
                                Vendor Portal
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
                    {vendorNavGroups.map((group, groupIndex) => (
                        <div key={group.label ?? `group-${groupIndex}`} className={groupIndex > 0 ? "mt-5" : "mt-2"}>
                            {group.label && (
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
                                            onClick={() => onOpenChange(false)}
                                            className={`group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all ${isActive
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
                    ))}
                </div>

                <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                    <div className="mb-2 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Store Status
                        </span>
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600 dark:text-green-400">
                            <span className="h-2 w-2 rounded-full bg-green-500" />
                            {vendorProfile.storeStatus}
                        </span>
                    </div>

                    <Separator className="my-2" />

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
                        description="You will be signed out of your MOTOMETER vendor account."
                        confirmLabel="Log out"
                        variant="destructive"
                        onConfirm={handleLogout}
                    />
                </div>
            </aside>
        </div>
    );
}
