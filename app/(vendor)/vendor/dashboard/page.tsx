import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { VendorDashboard } from "@/components/vendor/dashboard";
import prisma from "@/lib/dbconnect";
import { getVendorDashboard } from "@/lib/vendor-dashboard";
import { getVendorPortalSession } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function Page() {
    const auth = await getVendorPortalSession();
    if (auth?.role !== "VENDOR") redirect("/login");

    const vendor = await prisma.vendor.findUnique({
        where: { userId: auth.sub, status: "ACTIVE" },
        select: { id: true, businessName: true },
    });
    if (!vendor) redirect("/login");

    const dashboard = await getVendorDashboard(vendor.id, vendor.businessName);
    return <VendorDashboard data={dashboard} />;
}
