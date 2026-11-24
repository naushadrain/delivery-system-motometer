"use client";

import { useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";
import { VendorLogo } from "./vendor-logo";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { VendorNavLinks } from "./vendor-nav-links";
import { clearStoredAuth } from "@/lib/auth-client";

interface VendorMobileSidebarProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function VendorMobileSidebar({
    open,
    onOpenChange,
}: VendorMobileSidebarProps) {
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
                className={`absolute inset-y-0 left-0 flex w-[280px] flex-col bg-white shadow-2xl transition-transform duration-200 dark:bg-sidebar ${open ? "translate-x-0" : "-translate-x-full"}`}
            >
                <div className="relative border-b border-slate-200 p-4 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <VendorLogo />
                        <span className="text-[9px] font-bold uppercase tracking-[0.28em] text-primary dark:text-brand-cyan">
                            Vendor Portal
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

                <VendorNavLinks onSelect={() => onOpenChange(false)} />

                <div className="border-t border-slate-200 p-3 dark:border-slate-800">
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
