import "server-only";

import { AuthError } from "@/lib/auth";
import prisma from "@/lib/dbconnect";
import type { Prisma } from "@/lib/generated/prisma/client";

const settingsSelect = {
    id: true,
    businessName: true,
    address: true,
    storeName: true,
    storeAddress: true,
    openingTime: true,
    closingTime: true,
    orderNotifications: true,
    deliveryNotifications: true,
    paymentNotifications: true,
    defaultVehicle: true,
    defaultPickupAddress: true,
    deliveryInstructions: true,
    user: { select: { name: true, email: true, phone: true } },
} satisfies Prisma.VendorSelect;

export type VendorSettings = Omit<Prisma.VendorGetPayload<{ select: typeof settingsSelect }>, "id"> & {
    openOrderCount: number;
};

export async function countOpenVendorOrders(db: Prisma.TransactionClient, vendorId: string) {
    const [row] = await db.$queryRaw<{ count: number }[]>`
        select count(*)::int as count
        from vendor_orders
        where vendor_id = ${vendorId} and status
          and order_status not in ('DELIVERED', 'CANCELLED')
    `;
    return row.count;
}

export async function getVendorSettings(userId: string): Promise<VendorSettings> {
    const vendor = await prisma.vendor.findUnique({
        where: { userId, status: "ACTIVE", user: { isActive: true, deletedAt: null } },
        select: settingsSelect,
    });
    if (!vendor) throw new AuthError("Your vendor account is not active.", 403);

    const { id, ...settings } = vendor;
    return { ...settings, openOrderCount: await countOpenVendorOrders(prisma, id) };
}

/** Account deletion and order creation must take the same lock before checking vendor state. */
export async function lockActiveVendor(tx: Prisma.TransactionClient, userId: string, sessionVersion = 0) {
    const [locked] = await tx.$queryRaw<{ id: string }[]>`
        select id from vendors where "userId" = ${userId} for update
    `;
    if (!locked) throw new AuthError("Your vendor account is not active.", 403);

    const vendor = await tx.vendor.findUnique({
        where: { id: locked.id, status: "ACTIVE", user: { isActive: true, deletedAt: null, sessionVersion } },
        select: { id: true },
    });
    if (!vendor) throw new AuthError("Your vendor account or session is no longer active.", 403);

    return vendor.id;
}
