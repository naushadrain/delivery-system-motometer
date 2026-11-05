import type { Metadata } from "next";

import { VendorShell } from "@/components/vendor/vendor-shell";

/**
 * Titles for every page under `/vendor`.
 *
 * `template` lets each page export just its own name (`title: "Orders"`) and
 * still render as "Orders · MOTOMETER Vendor". `default` covers pages that
 * export no title, so nothing inherits the root layout's placeholder.
 */
export const metadata: Metadata = {
    title: {
        default: "Vendor Portal · BAK Capitals Nepal",
        template: "%s · MOTOMETER Vendor",
    },
    description:
        "Manage orders, products, customers and deliveries for your store on BAK Capitals Nepal.",
};

/**
 * This layout stays a Server Component on purpose.
 *
 * The sidebar collapse and mobile drawer are client state, so they live inside
 * `VendorShell` ("use client"). Because `children` is rendered on the server and
 * passed through the shell, every page under `/vendor` can remain a Server
 * Component — inlining the shell's state here would force `"use client"` on the
 * whole subtree.
 */
export default function VendorLayout({ children }: LayoutProps<"/vendor">) {
    return <VendorShell>{children}</VendorShell>;
}
