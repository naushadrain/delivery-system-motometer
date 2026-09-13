import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { getVendorDashboard } from "@/lib/vendor-dashboard";

export const runtime = "nodejs";

/** Live, authenticated data source used by the vendor dashboard refresh loop. */
export async function GET(request: Request) {
    try {
        const { sub: userId } = await requireRole(request, ["VENDOR"]);
        const vendor = await prisma.vendor.findUnique({
            where: { userId },
            select: { id: true, businessName: true, status: true },
        });

        if (!vendor || vendor.status !== "ACTIVE") {
            return Response.json({ message: "Your vendor account is not active." }, { status: 403 });
        }

        return Response.json(await getVendorDashboard(vendor.id, vendor.businessName), {
            headers: { "Cache-Control": "no-store" },
        });
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        throw error;
    }
}
