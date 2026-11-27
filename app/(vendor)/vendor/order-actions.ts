"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AuthError } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import { getVendorPortalSession } from "@/lib/vendor-portal-session";
import { lockActiveVendor } from "@/lib/vendor-settings";
import { vendorDeliveryFee } from "@/lib/vendor-delivery-data";

const orderId = z.string().min(1).max(100);
const transitions = { PROCESSING: "PENDING", READY: "PROCESSING" } as const;
const deliveryRequest = z.object({
    id: orderId,
    pickup: z.string().trim().min(3).max(500),
    destination: z.string().trim().min(3).max(500),
    vehicle: z.enum(["BIKE", "VAN"]),
    notes: z.string().trim().max(500),
});

export async function advanceVendorOrder(id: string, status: keyof typeof transitions) {
    const auth = await getVendorPortalSession();
    if (auth?.role !== "VENDOR") redirect("/login");
    if (!orderId.safeParse(id).success || !Object.hasOwn(transitions, status)) return;
    await prisma.$transaction(async (tx) => {
        const vendorId = await lockActiveVendor(tx, auth.sub, auth.sessionVersion);
        await tx.$executeRaw`
            update vendor_orders set order_status = ${status}, updated_at = now()
            where vendor_id = ${vendorId} and id = ${id} and vendor_orders.status and order_status = ${transitions[status]}
        `;
    });
    revalidatePath("/vendor", "layout");
}

export async function requestVendorDelivery(_: string, form: FormData): Promise<string> {
    const auth = await getVendorPortalSession();
    if (auth?.role !== "VENDOR") redirect("/login");
    const parsed = deliveryRequest.safeParse(Object.fromEntries(form));
    if (!parsed.success) return "Select an order and vehicle, and enter valid pickup and delivery addresses.";
    const { id, pickup, destination, vehicle, notes } = parsed.data;
    const fee = vendorDeliveryFee[vehicle];
    let number: string;
    try {
        number = await prisma.$transaction(async (tx) => {
            const vendorId = await lockActiveVendor(tx, auth.sub, auth.sessionVersion);
            const [updated] = await tx.$queryRaw<{ number: string }[]>`
                update vendor_orders set requires_delivery = true, vehicle_type = ${vehicle}, pickup_address = ${pickup},
                    pickup_latitude = null, pickup_longitude = null, delivery_address = ${destination},
                    delivery_latitude = null, delivery_longitude = null, notes = ${notes}, delivery_charge = ${fee},
                    total = subtotal - order_discount + ${fee}, updated_at = now()
                where vendor_id = ${vendorId} and id = ${id} and status and not requires_delivery
                    and payment_status = 'PENDING' and order_status in ('PENDING', 'PROCESSING', 'READY')
                    and subtotal::bigint - order_discount + ${fee} <= 2147483647
                returning order_number as number
            `;
            if (!updated) throw new AuthError("This order is no longer eligible for delivery.", 409);
            return updated.number;
        });
    } catch (error) {
        if (error instanceof AuthError) return error.message;
        throw error;
    }
    revalidatePath("/vendor", "layout");
    redirect(`/vendor/deliveries/${encodeURIComponent(number)}`);
}
