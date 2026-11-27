import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { getVendorDashboard } from "@/lib/vendor-dashboard";

export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

/** Authenticated dashboard snapshot for the signed-in vendor. */
export async function GET(request: Request) {
    try {
        const { sub: userId } = await requireRole(request, ["VENDOR"]);
        const vendor = await prisma.vendor.findUnique({
            where: { userId },
            select: { id: true, businessName: true, status: true },
        });

        if (!vendor || vendor.status !== "ACTIVE") {
            return Response.json({ message: "Your vendor account is not active." }, { status: 403, headers });
        }

        const requestedVendorId = new URL(request.url).searchParams.get("vendorId");
        if (requestedVendorId !== null && requestedVendorId !== vendor.id) {
            return Response.json({ message: "Your vendor session has changed." }, { status: 409, headers });
        }

        return Response.json(await getVendorDashboard(vendor.id, vendor.businessName), { headers });
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status, headers });
        throw error;
    }
}
