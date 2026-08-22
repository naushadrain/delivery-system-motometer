"use client";

import { useState } from "react";

import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { MobileSidebar } from "./mobile-sidebar";

interface DashboardShellProps {
    children: React.ReactNode;
}

export function DashboardShell({
    children,
}: DashboardShellProps) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="fixed inset-0 flex overflow-hidden bg-slate-50 dark:bg-[#0B1220]">

            {/* Desktop Sidebar */}
            <Sidebar
                collapsed={collapsed}
                onToggle={() => setCollapsed(!collapsed)}
            />

            {/* Mobile Sidebar */}
            <MobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

            {/* Main */}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

                <Header onMobileMenu={() => setMobileOpen(true)} />

                <main className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                    {children}
                </main>

            </div>
        </div>
    );
}
