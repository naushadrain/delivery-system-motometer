import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { getVendorNotifications, markVendorNotificationsRead } from "@/lib/vendor-notifications";

export const runtime = "nodejs";

async function getActiveVendorId(request: Request) {
    const { sub: userId } = await requireRole(request, ["VENDOR"]);
    const vendor = await prisma.vendor.findUnique({ where: { userId }, select: { id: true, status: true } });
    if (!vendor || vendor.status !== "ACTIVE") throw new AuthError("Your vendor account is not active.", 403);
    return vendor.id;
}

/** Returns only the authenticated vendor's notifications for live refreshes. */
export async function GET(request: Request) {
    try {
        const vendorId = await getActiveVendorId(request);
        return Response.json({ notifications: await getVendorNotifications(vendorId) }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        throw error;
    }
}

/** Marks this vendor's notifications as read without trusting a client-supplied vendor id. */
export async function PATCH(request: Request) {
    try {
        await markVendorNotificationsRead(await getActiveVendorId(request));
        return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        throw error;
    }
}
