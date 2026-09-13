import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { NotificationsPage } from "@/components/vendor/pages";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import { verifyAuthToken } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { getVendorNotifications } from "@/lib/vendor-notifications";

export const metadata: Metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

async function getAuthenticatedVendorNotifications(token: string) {
    try {
        const auth = await verifyAuthToken(token);
        if (auth.role !== "VENDOR") return null;
        const vendor = await prisma.vendor.findUnique({ where: { userId: auth.sub }, select: { id: true, status: true } });
        if (!vendor || vendor.status !== "ACTIVE") return null;
        return getVendorNotifications(vendor.id);
    } catch {
        return null;
    }
}

export default async function Page() {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    if (!token) redirect("/login");

    const notifications = await getAuthenticatedVendorNotifications(token);
    if (!notifications) redirect("/login");
    return <NotificationsPage notifications={notifications} />;
}
