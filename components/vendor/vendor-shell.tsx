"use client";

import { useState } from "react";

import { VendorSidebar } from "./vendor-sidebar";
import { VendorMobileSidebar } from "./vendor-mobile-sidebar";
import { VendorHeader } from "./vendor-header";

export function VendorShell({ children }: { children: React.ReactNode }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0B1220]">
            {/* Desktop sidebar */}
            <VendorSidebar
                collapsed={collapsed}
                onToggle={() => setCollapsed((v) => !v)}
            />

            {/* Mobile drawer */}
            <VendorMobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

            {/* Main */}
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <VendorHeader
                    onMobileMenu={() => setMobileOpen(true)}
                    mobileMenuOpen={mobileOpen}
                />

                <main className="flex-1 overflow-y-auto p-4 sm:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
}
