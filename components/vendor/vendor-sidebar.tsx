"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { VendorLogo } from "./vendor-logo";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { VendorNavLinks } from "./vendor-nav-links";
import { clearStoredAuth } from "@/lib/auth-client";

export function VendorSidebar({ collapsed }: { collapsed: boolean }) {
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
            id="vendor-desktop-navigation"
            className={`hidden h-screen shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-sidebar lg:flex lg:flex-col ${collapsed ? "w-[68px]" : "w-[264px]"}`}
        >
            {/* Logo */}
            <div className={`flex h-16 shrink-0 items-center ${collapsed ? "justify-center" : "px-5"}`}>
                <Link
                    href="/vendor/dashboard"
                    className="flex items-center gap-2"
                >
                    <VendorLogo compact={collapsed} />
                    <span className={collapsed ? "sr-only" : "text-[9px] font-bold uppercase tracking-[0.28em] text-primary dark:text-brand-cyan"}>
                        Vendor Portal
                    </span>
                </Link>
            </div>

            <Separator />

            <VendorNavLinks collapsed={collapsed} />

            {/* Bottom */}
            <div className="border-t border-slate-200 p-3 dark:border-slate-800">
                <ConfirmationDialog
                    trigger={
                        <Button
                            variant="ghost"
                            title={collapsed ? "Logout" : undefined}
                            className={`mt-1 w-full text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 ${collapsed ? "justify-center" : "justify-start gap-3"}`}
                        >
                            <LogOut className="h-4 w-4" aria-hidden="true" />
                            <span className={collapsed ? "sr-only" : undefined}>Logout</span>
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
