import { AuthError, requireRole } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { Prisma } from "@/lib/generated/prisma/client";
import { productOptionSchema } from "@/lib/validations/product-options";
import { lockActiveVendor } from "@/lib/vendor-settings";

export async function POST(request: Request) {
    try {
        const auth = await requireRole(request, ["VENDOR"]);
        if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
            return Response.json({ message: "Expected JSON product option data." }, { status: 415 });
        }
        const result = productOptionSchema.safeParse(await request.json().catch(() => null));
        if (!result.success) return Response.json({ message: result.error.issues[0].message }, { status: 400 });

        const option = result.data;
        const saved = await prisma.$transaction(async (tx) => {
            const vendorId = await lockActiveVendor(tx, auth.sub, auth.sessionVersion);
            const data = { vendorId, name: option.name, nameKey: option.name.toLowerCase() };
            if (option.kind === "type") {
                return tx.vendorProductType.create({
                    data: { ...data, mode: option.mode },
                    select: { id: true, name: true, mode: true },
                });
            }
            return tx.vendorProductCategory.create({ data, select: { id: true, name: true } });
        });
        return Response.json({ option: saved }, { status: 201 });
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status });
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return Response.json({ message: "You already have an option with that name." }, { status: 409 });
        }
        console.error("Unable to create vendor product option:", error);
        return Response.json({ message: "Unable to save this option. Please try again." }, { status: 500 });
    }
}
