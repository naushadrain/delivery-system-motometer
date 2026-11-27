"use client";

import { useState } from "react";

import { VendorSidebar } from "./vendor-sidebar";
import { VendorMobileSidebar } from "./vendor-mobile-sidebar";
import { VendorHeader } from "./vendor-header";
import type { VendorStoreHours } from "./vendor-store-status";

/**
 * Chrome around every vendor page: desktop sidebar, mobile drawer, header.
 *
 * Owns the desktop sidebar and mobile drawer state and renders `children`
 * straight through, so the pages it wraps stay Server Components.
 */
export function VendorShell({ children, storeHours }: {
    children: React.ReactNode;
    storeHours: (VendorStoreHours & { businessName: string }) | null;
}) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            {/* Desktop sidebar */}
            <VendorSidebar collapsed={sidebarCollapsed} />

            {/* Mobile drawer */}
            <VendorMobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />

            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <VendorHeader
                    sidebarCollapsed={sidebarCollapsed}
                    onToggleSidebar={() => setSidebarCollapsed((collapsed) => !collapsed)}
                    onMobileMenu={() => setMobileOpen(true)}
                    mobileMenuOpen={mobileOpen}
                    storeHours={storeHours}
                    businessName={storeHours?.businessName}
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
