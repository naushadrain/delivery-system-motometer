"use client";

import { useState } from "react";

import { VendorSidebar } from "./vendor-sidebar";
import { VendorMobileSidebar } from "./vendor-mobile-sidebar";
import { VendorHeader } from "./vendor-header";

/**
 * Chrome around every vendor page: desktop sidebar, mobile drawer, header.
 *
 * This is the vendor portal's only layout-level Client Component. It owns the
 * two pieces of UI state that need the browser — whether the sidebar is
 * collapsed and whether the mobile drawer is open — and renders `children`
 * straight through, so the pages it wraps stay Server Components.
 */
export function VendorShell({ children }: { children: React.ReactNode }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-[#0B1220]">
            {/* Desktop sidebar */}
            <VendorSidebar
                collapsed={collapsed}
                onToggle={() => setCollapsed((value) => !value)}
            />

            {/* Mobile drawer */}
            <VendorMobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <VendorHeader
                    onMobileMenu={() => setMobileOpen(true)}
                    mobileMenuOpen={mobileOpen}
                />

                <main
                    id="vendor-main"
                    className="flex-1 overflow-y-auto p-4 sm:p-6"
                >
                    {/* Caps line length on ultra-wide screens */}
                    <div className="mx-auto w-full max-w-[1600px]">{children}</div>
                </main>
            </div>
        </div>
    );
}
