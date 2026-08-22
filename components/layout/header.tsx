"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Bell,
    Menu,
    Search,
    Sun,
    Moon,
    User,
    Settings,
    LogOut,
} from "lucide-react";

import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
    Avatar,
    AvatarFallback,
} from "@/components/ui/avatar";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearStoredAuth, getStoredAuth } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

interface HeaderProps {
    onMobileMenu: () => void;
}

const ROLE_LABELS: Record<string, string> = {
    SUPER_ADMIN: "Super Admin",
    VENDOR: "Vendor",
    RIDER: "Rider",
    CUSTOMER: "Customer",
};

export function Header({ onMobileMenu }: HeaderProps) {
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const user = getStoredAuth()?.user;

    const initials = user
        ? user.name
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase())
              .join("")
        : "?";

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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-[#0B1220]/95 sm:px-6">

            {/* Left */}
            <div className="flex items-center gap-3">

                {/* Mobile menu */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onMobileMenu}
                    className="lg:hidden"
                    aria-label="Open navigation menu"
                >
                    <Menu className="h-5 w-5" />
                </Button>

                {/* Search */}
                <div className="hidden items-center md:flex">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search..."
                            className="h-9 w-[220px] rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-[#2A6CE7] focus:ring-2 focus:ring-[#2A6CE7]/10 dark:border-slate-700 dark:bg-slate-900"
                        />
                    </div>
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-1">

                {/* Theme */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                        setTheme(theme === "dark" ? "light" : "dark")
                    }
                >
                    <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />

                    <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />

                    <span className="sr-only">
                        Toggle theme
                    </span>
                </Button>

                {/* Notification */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    render={<Link href="/notifications" aria-label="Notifications" />}
                >
                    <Bell className="h-5 w-5" />

                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#0B1220]" />
                </Button>

                {/* User */}
                <DropdownMenu>
                    <DropdownMenuTrigger className="ml-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-[#2A6CE7] text-xs font-semibold text-white">
                                {initials}
                            </AvatarFallback>
                        </Avatar>

                        <div className="hidden text-left sm:block">
                            <p className="max-w-[140px] truncate text-sm font-semibold">
                                {user?.name ?? "Account"}
                            </p>

                            <p className="text-[11px] text-slate-500">
                                {user ? ROLE_LABELS[user.role] ?? user.role : ""}
                            </p>
                        </div>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        className="w-48"
                    >
                        <DropdownMenuItem render={<Link href="/settings" />}>
                            <User className="mr-2 h-4 w-4" />
                            Profile
                        </DropdownMenuItem>

                        <DropdownMenuItem render={<Link href="/settings" />}>
                            <Settings className="mr-2 h-4 w-4" />
                            Settings
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                            variant="destructive"
                            onClick={handleLogout}
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
