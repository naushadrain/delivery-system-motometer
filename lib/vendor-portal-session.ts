import "server-only";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { AuthError, verifyAuthToken } from "@/lib/auth";
import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";
import prisma from "@/lib/dbconnect";

export const getVendorPortalSession = cache(async () => {
    const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;

    try {
        return await verifyAuthToken(token);
    } catch (error) {
        if (error instanceof AuthError) return null;
        throw error;
    }
});

export const requireVendorStore = cache(async () => {
    const auth = await getVendorPortalSession();
    if (!auth) redirect("/login");
    if (auth.role !== "VENDOR") notFound();

    const vendor = await prisma.vendor.findUnique({
        where: { userId: auth.sub, status: "ACTIVE" },
        select: { id: true, businessName: true, openingTime: true, closingTime: true },
    });
    if (!vendor) notFound();
    return { ...vendor, initialTime: Date.now() };
});

export async function requireVendorId() {
    return (await requireVendorStore()).id;
}
