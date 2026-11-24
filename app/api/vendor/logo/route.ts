import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { wasabiFileReadUrl } from "@/lib/wasabi";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
    try {
        const { sub: userId } = await requireRole(request, ["VENDOR"]);
        const vendor = await prisma.vendor.findUnique({
            where: { userId },
            select: { status: true, logoUrl: true, logoPublicId: true },
        });
        if (vendor?.status !== "ACTIVE" || !vendor.logoUrl) {
            return new Response(null, { status: 404, headers });
        }

        const url = await wasabiFileReadUrl(vendor.logoUrl, vendor.logoPublicId);
        return new Response(null, { status: 307, headers: { ...headers, Location: url ?? vendor.logoUrl } });
    } catch (error) {
        if (error instanceof AuthError) {
            return new Response(null, { status: error.status, headers });
        }
        throw error;
    }
}
