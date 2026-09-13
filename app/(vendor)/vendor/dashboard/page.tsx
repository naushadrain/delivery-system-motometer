import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { VendorDashboard } from "@/components/vendor/dashboard";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { verifyAuthToken } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { getVendorDashboard } from "@/lib/vendor-dashboard";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

async function getAuthenticatedVendorDashboard(token: string) {
    try {
        const auth = await verifyAuthToken(token);
        if (auth.role !== "VENDOR") return null;
        const vendor = await prisma.vendor.findUnique({ where: { userId: auth.sub }, select: { id: true, businessName: true, status: true } });
        if (!vendor || vendor.status !== "ACTIVE") return null;
        return getVendorDashboard(vendor.id, vendor.businessName);
    } catch {
        return null;
    }
}

export default async function Page() {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    if (!token) redirect("/login");

    const dashboard = await getAuthenticatedVendorDashboard(token);
    if (!dashboard) redirect("/login");
    return <VendorDashboard data={dashboard} />;
}
