"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { vendorNavItems } from "./vendor-nav";

export function VendorNavLinks({ collapsed = false, onSelect }: {
    collapsed?: boolean;
    onSelect?: () => void;
}) {
    const pathname = usePathname();

    return (
        <nav aria-label="Vendor pages" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-2">
            {vendorNavItems.map(({ href, title, icon: Icon }) => {
                const isActive = pathname === href || pathname.startsWith(`${href}/`);
                return (
                    <Link
                        key={href}
                        href={href}
                        onClick={onSelect}
                        title={collapsed ? title : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex h-9 shrink-0 items-center rounded-lg text-sm font-medium transition-colors ${collapsed ? "justify-center" : "gap-2 px-3"} ${isActive
                            ? "bg-sidebar-primary text-sidebar-primary-foreground"
                            : "text-slate-600 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground dark:text-slate-300"
                        }`}
                    >
                        <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                        <span className={collapsed ? "sr-only" : undefined}>{title}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
