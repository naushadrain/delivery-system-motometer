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
    PanelLeftClose,
    PanelLeftOpen,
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
import { vendorNavItems } from "@/components/vendor/vendor-nav";
import { clearStoredAuth } from "@/lib/auth-client";
import { VendorStoreStatus, type VendorStoreHours } from "./vendor-store-status";

function usePageTitle() {
    const pathname = usePathname();
    // Most specific matching nav href wins (longest prefix).
    const match = vendorNavItems
        .filter(
            (item) =>
                pathname === item.href || pathname.startsWith(`${item.href}/`)
        )
        .sort((a, b) => b.href.length - a.href.length)[0];
    return match?.title ?? "Vendor Portal";
}

export function VendorHeader({
    sidebarCollapsed,
    onToggleSidebar,
    onMobileMenu,
    mobileMenuOpen,
    storeHours,
    businessName = "Vendor",
}: {
    sidebarCollapsed: boolean;
    onToggleSidebar: () => void;
    onMobileMenu: () => void;
    mobileMenuOpen: boolean;
    storeHours: VendorStoreHours | null;
    businessName?: string;
}) {
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const title = usePageTitle();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const SidebarIcon = sidebarCollapsed ? PanelLeftOpen : PanelLeftClose;
    const sidebarAction = sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar";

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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
            {/* Left */}
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={onToggleSidebar}
                    className="hidden lg:inline-flex"
                    title={sidebarAction}
                    aria-label={sidebarAction}
                    aria-expanded={!sidebarCollapsed}
                    aria-controls="vendor-desktop-navigation"
                >
                    <SidebarIcon className="size-5" aria-hidden="true" />
                </Button>
                <button
                    type="button"
                    onClick={onMobileMenu}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
                    aria-label="Open menu"
                    aria-expanded={mobileMenuOpen}
                    aria-controls="vendor-mobile-navigation"
                >
                    <Menu className="h-5 w-5" />
                </button>

                <div className="min-w-0">
                    {storeHours && <VendorStoreStatus {...storeHours} />}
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
                            className="h-9 w-[240px] rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 dark:border-slate-700 dark:bg-slate-900"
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
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-background" />
                    <span className="sr-only">Notifications</span>
                </Button>

                {/* Vendor profile */}
                <DropdownMenu>
                    <DropdownMenuTrigger className="ml-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium outline-none hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-brand-blue text-xs font-semibold text-white">
                                {businessName.trim().slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="hidden text-left sm:block">
                            <p className="text-sm font-semibold leading-tight">
                                {businessName}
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
