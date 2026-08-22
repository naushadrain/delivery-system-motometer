"use client";

import { useState } from "react";

import { Sidebar } from "./sidebar";
import { Header } from "./header";

interface DashboardShellProps {
    children: React.ReactNode;
}

export function DashboardShell({
    children,
}: DashboardShellProps) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="fixed inset-0 flex overflow-hidden bg-slate-50 dark:bg-[#0B1220]">

            {/* Desktop Sidebar */}
            <Sidebar
                collapsed={collapsed}
                onToggle={() => setCollapsed(!collapsed)}
            />

            {/* Main */}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

                <Header
                    onMobileMenu={() => {
                        // Mobile sidebar will be added next
                    }}
                />

                <main className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                    {children}
                </main>

            </div>
        </div>
    );
}