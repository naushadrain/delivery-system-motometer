"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
    Bell,
    HelpCircle,
    LogOut,
    Menu,
    Moon,
    Search,
    Settings,
    Sun,
    User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { ConfirmationDialog } from "@/components/vendor/confirmation-dialog";
import { vendorNavGroups } from "@/components/vendor/vendor-nav";
import { vendorProfile } from "@/lib/vendor-data";
import { clearStoredAuth } from "@/lib/auth-client";

function usePageTitle() {
    const pathname = usePathname();
    const items = vendorNavGroups.flatMap((group) => group.items);
    // Most specific matching nav href wins (longest prefix).
    const match = items
        .filter(
            (item) =>
                pathname === item.href || pathname.startsWith(`${item.href}/`)
        )
        .sort((a, b) => b.href.length - a.href.length)[0];
    return match?.title ?? "Vendor Portal";
}

export function VendorHeader({
    onMobileMenu,
    mobileMenuOpen,
}: {
    onMobileMenu: () => void;
    mobileMenuOpen: boolean;
}) {
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const title = usePageTitle();
    const [logoutOpen, setLogoutOpen] = useState(false);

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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-[#0B1220]/95 sm:px-6">
            {/* Left */}
            <div className="flex min-w-0 items-center gap-3">
                <button
                    type="button"
                    onClick={onMobileMenu}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A6CE7] dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
                    aria-label="Open menu"
                    aria-expanded={mobileMenuOpen}
                    aria-controls="vendor-mobile-navigation"
                >
                    <Menu className="h-5 w-5" />
                </button>

                <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#2A6CE7] dark:text-[#26D9F0]">
                        Vendor
                    </p>
                    <h1 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {title}
                    </h1>
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-1">
                {/* Search */}
                <div className="mr-1 hidden items-center md:flex">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search orders, products..."
                            className="h-9 w-[240px] rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-[#2A6CE7] focus:ring-2 focus:ring-[#2A6CE7]/10 dark:border-slate-700 dark:bg-slate-900"
                        />
                    </div>
                </div>

                {/* Theme */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                >
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                </Button>

                {/* Notifications */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    render={<Link href="/vendor/notifications" />}
                >
                    <Bell className="h-5 w-5" />
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#0B1220]" />
                    <span className="sr-only">Notifications</span>
                </Button>

                {/* Vendor profile */}
                <DropdownMenu>
                    <DropdownMenuTrigger className="ml-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium outline-none hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-[#2A6CE7] text-xs font-semibold text-white">
                                KM
                            </AvatarFallback>
                        </Avatar>
                        <div className="hidden text-left sm:block">
                            <p className="text-sm font-semibold leading-tight">
                                {vendorProfile.businessName}
                            </p>
                            <p className="text-[11px] text-slate-500">Vendor</p>
                        </div>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem render={<Link href="/vendor/profile" />}>
                            <User className="mr-2 h-4 w-4" />
                            Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem render={<Link href="/vendor/settings" />}>
                            <Settings className="mr-2 h-4 w-4" />
                            Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() =>
                                toast.add({
                                    title: "Help Center",
                                    description: "Support resources are coming soon.",
                                    type: "info",
                                })
                            }
                        >
                            <HelpCircle className="mr-2 h-4 w-4" />
                            Help
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setLogoutOpen(true)}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <ConfirmationDialog
                open={logoutOpen}
                onOpenChange={setLogoutOpen}
                title="Log out?"
                description="You will be signed out of your MOTOMETER vendor account."
                confirmLabel="Log out"
                variant="destructive"
                onConfirm={handleLogout}
            />
        </header>
    );
}
