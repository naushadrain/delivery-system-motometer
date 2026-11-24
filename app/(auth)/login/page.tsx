"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, Mail, ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { BrandLogo } from "@/components/brand-logo";
import { toast } from "@/components/ui/toast";

const ROLE_REDIRECTS: Record<string, string> = {
    SUPER_ADMIN: "/dashboard",
    VENDOR: "/vendor/dashboard",
    RIDER: "/vendor/dashboard",
    CUSTOMER: "/vendor/dashboard",
};

export default function LoginPage() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const url = new URL(window.location.href);
        if (url.searchParams.get("verified") !== "1") return;
        url.searchParams.delete("verified");
        window.history.replaceState(null, "", url);
        toast.add({ title: "Email verified", description: "You can now sign in.", type: "success" });
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message ?? "Unable to sign in.");
                return;
            }

            localStorage.setItem("auth_token", data.token);
            localStorage.setItem("auth_user", JSON.stringify(data.user));

            router.push(ROLE_REDIRECTS[data.user.role] ?? "/dashboard");
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="min-h-screen bg-background">
            <div className="grid min-h-screen lg:grid-cols-2">

                {/* Left - Branding */}
                <div className="relative hidden overflow-hidden lg:flex">
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-navy via-brand-blue to-brand-cyan" />

                    {/* Decorative circles */}
                    <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
                    <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

                    <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">

                        {/* Logo */}
                        {/* <div>
                            <div className="inline-flex rounded-2xl bg-white px-6 py-4 shadow-xl">
                                <BrandLogo className="h-24 w-auto" />
                            </div>
                        </div> */}

                        {/* Content */}
                        <div className="max-w-xl text-white">
                            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-100">
                                Delivery Management System
                            </p>

                            <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
                                Manage your deliveries
                                <span className="block text-cyan-200">
                                    smarter and faster.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-lg text-base leading-7 text-blue-50/90">
                                Manage vendors, riders, vehicles, orders and
                                deliveries from one powerful platform built
                                for BAK Capitals Nepal.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <div className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
                                    Vendor Management
                                </div>

                                <div className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
                                    Rider Management
                                </div>

                                <div className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm backdrop-blur-sm">
                                    Delivery Tracking
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <p className="text-sm text-white/70">
                            © {new Date().getFullYear()} BAK Capitals Nepal. All
                            rights reserved.
                        </p>
                    </div>
                </div>

                {/* Right - Login */}
                <div className="flex items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
                    <div className="w-full max-w-md">

                        {/* Mobile Logo */}
                        <div className="mb-8 flex justify-center lg:hidden">
                            <BrandLogo className="h-20 w-auto" />
                        </div>

                        {/* Heading */}
                        <div className="mb-8 text-center lg:text-left">
                            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary dark:text-brand-cyan">
                                Welcome Back
                            </p>

                            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                                Sign in to your account
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                Enter your credentials to access the
                                BAK Capitals Nepal delivery management system.
                            </p>
                        </div>

                        {/* Login Card */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-card sm:p-8">

                            <form onSubmit={handleLogin} className="space-y-5">

                                {/* Email */}
                                <div className="space-y-2">
                                    <Label htmlFor="email">
                                        Email Address
                                    </Label>

                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="admin@motometer.com"
                                            value={email}
                                            onChange={(e) =>
                                                setEmail(e.target.value)
                                            }
                                            className="h-11 pl-10"
                                        />
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="password">
                                            Password
                                        </Label>

                                        
                                    </div>

                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                        <Input
                                            id="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) =>
                                                setPassword(e.target.value)
                                            }
                                            className="h-11 pl-10 pr-10"
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    !showPassword
                                                )
                                            }
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-white"
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Remember */}
                                <div className="flex  justify-between space-x-2">
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="remember" />

                                    <Label
                                        htmlFor="remember"
                                        className="cursor-pointer text-sm font-normal text-slate-500 dark:text-slate-400"
                                    >
                                        Remember me
                                    </Label>
                                    </div>
                                    <div>
                                        <Link
                                            href="/forgot-password"
                                            className="text-sm font-medium text-primary hover:underline dark:text-brand-cyan"
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>
                                </div>

                                {/* Error */}
                                {error && (
                                    <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
                                        {error}
                                    </p>
                                )}

                                {/* Login Button */}
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="h-11 w-full font-semibold shadow-sm transition-all disabled:opacity-70"
                                >
                                    {isSubmitting ? (
                                        <>
                                            Signing in
                                            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                        </>
                                    ) : (
                                        <>
                                            Sign In
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </>
                                    )}
                                </Button>
                            </form>

                            {/* Bottom Text */}
                            <div className="mt-6 border-t border-slate-200 pt-5 text-center dark:border-slate-800">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Own a business? {" "}
                                    <Link
                                        href="/register"
                                        className="font-medium text-primary hover:underline dark:text-brand-cyan"
                                    >
                                        Register as a vendor
                                    </Link>
                                </p>
                            </div>
                        </div>

                        {/* Mobile Footer */}
                        <p className="mt-8 text-center text-xs text-slate-400 lg:hidden">
                            © {new Date().getFullYear()} BAK Capitals Nepal
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}
