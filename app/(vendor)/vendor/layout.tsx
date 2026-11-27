import type { Metadata } from "next";

import { VendorShell } from "@/components/vendor/vendor-shell";
import prisma from "@/lib/dbconnect";
import { requireVendorId } from "@/lib/vendor-portal-session";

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

async function getVendorStoreHours() {
    const id = await requireVendorId();

    try {
        const vendor = await prisma.vendor.findUnique({
            where: { id },
            select: { businessName: true, openingTime: true, closingTime: true },
        });
        return vendor ? { ...vendor, initialTime: Date.now() } : null;
    } catch (error) {
        console.error("Could not load vendor store hours:", error);
        return null;
    }
}

export default async function VendorLayout({ children }: LayoutProps<"/vendor">) {
    const storeHours = await getVendorStoreHours();
    return <VendorShell storeHours={storeHours}>{children}</VendorShell>;
}
