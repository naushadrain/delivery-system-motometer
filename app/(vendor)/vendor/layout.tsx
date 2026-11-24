import type { Metadata } from "next";
import { cookies } from "next/headers";

import { VendorShell } from "@/components/vendor/vendor-shell";
import { verifyAuthToken } from "@/lib/auth";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import prisma from "@/lib/dbconnect";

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
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    const auth = token ? await verifyAuthToken(token).catch(() => null) : null;
    if (auth?.role !== "VENDOR" || !auth.sub) return null;

    try {
        const vendor = await prisma.vendor.findUnique({
            where: { userId: auth.sub, status: "ACTIVE" },
            select: { openingTime: true, closingTime: true },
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
