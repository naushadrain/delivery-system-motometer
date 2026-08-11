"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";

const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Solutions", href: "#solutions" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "For Vendors", href: "#for-vendors" },
    { label: "For Riders", href: "#for-riders" },
    { label: "About Us", href: "#about" },
    { label: "Contact", href: "#contact" },
];

function Logo() {
    return (
        <Link href="#home" className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight text-[#123A9C] dark:text-white">
                MOTOMETER
            </span>
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.28em] text-[#2A6CE7] dark:text-[#26D9F0]">
                Nepal
            </span>
        </Link>
    );
}

export function Navbar() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header
            className={`sticky top-0 z-50 w-full transition-all ${
                scrolled
                    ? "border-b border-slate-200 bg-white/80 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-[#07111F]/80"
                    : "border-b border-transparent bg-transparent"
            }`}
        >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Logo />

                <nav className="hidden items-center gap-7 lg:flex">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="text-sm font-medium text-slate-600 transition-colors hover:text-[#2A6CE7] dark:text-slate-300 dark:hover:text-[#26D9F0]"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 lg:flex">
                    <Button variant="ghost" render={<Link href="/login" />}>
                        Login
                    </Button>

                    <Button className="bg-[#2A6CE7] hover:bg-[#1F5AC9]" render={<Link href="/login" />}>
                        Get Started
                    </Button>
                </div>

                <Sheet>
                    <SheetTrigger
                        render={<Button variant="ghost" size="icon" className="lg:hidden" />}
                    >
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Open menu</span>
                    </SheetTrigger>

                    <SheetContent side="right" className="w-full sm:max-w-xs">
                        <SheetTitle className="sr-only">Navigation</SheetTitle>

                        <div className="flex flex-col gap-1 p-5">
                            <div className="mb-4">
                                <Logo />
                            </div>

                            {navLinks.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-[#2A6CE7] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#26D9F0]"
                                >
                                    {link.label}
                                </a>
                            ))}

                            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                                <Button variant="outline" render={<Link href="/login" />}>
                                    Login
                                </Button>

                                <Button className="bg-[#2A6CE7] hover:bg-[#1F5AC9]" render={<Link href="/login" />}>
                                    Get Started
                                </Button>
                            </div>
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    );
}
