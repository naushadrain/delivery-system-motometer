"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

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

function Logo({ onClick }: { onClick?: () => void }) {
    return (
        <Link href="#home" onClick={onClick}>
            <BrandLogo className="h-14 w-auto sm:h-16" />
        </Link>
    );
}

export function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header
            className={`sticky top-0 z-40 w-full shrink-0 border-b bg-card/95 backdrop-blur-md transition-shadow ${
                scrolled
                    ? "border-border shadow-sm"
                    : "border-transparent"
            }`}
        >
            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
                <Logo />

                <nav className="hidden items-center gap-7 lg:flex">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="text-sm font-medium text-slate-600 transition-colors hover:text-primary dark:text-slate-300 dark:hover:text-brand-cyan"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <div className="hidden items-center gap-2 lg:flex">
                    <Button variant="ghost" render={<Link href="/login" />}>
                        Login
                    </Button>

                    <Button render={<Link href="/login" />}>
                        Get Started
                    </Button>
                </div>

                <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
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
                                <Logo onClick={() => setMenuOpen(false)} />
                            </div>

                            {navLinks.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-primary dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-cyan"
                                >
                                    {link.label}
                                </a>
                            ))}

                            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                                <Button variant="outline" render={<Link href="/login" />}>
                                    Login
                                </Button>

                                <Button render={<Link href="/login" />}>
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
