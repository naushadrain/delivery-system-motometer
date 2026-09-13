import "server-only";

import prisma from "@/lib/dbconnect";

export type VendorNotification = {
    id: string;
    category: "Orders" | "Deliveries" | "Payments" | "System";
    title: string;
    description: string;
    read: boolean;
    createdAt: string;
};

type NotificationRow = {
    id: string;
    category: "ORDERS" | "DELIVERIES" | "PAYMENTS" | "SYSTEM";
    title: string;
    description: string;
    is_read: boolean;
    created_at: Date;
};

const categoryLabels = {
    ORDERS: "Orders",
    DELIVERIES: "Deliveries",
    PAYMENTS: "Payments",
    SYSTEM: "System",
} as const;

/** Reads notifications belonging exclusively to the supplied vendor. */
export async function getVendorNotifications(vendorId: string): Promise<VendorNotification[]> {
    const rows = await prisma.$queryRaw<NotificationRow[]>`
        select id, category, title, description, is_read, created_at
        from vendor_notifications
        where vendor_id = ${vendorId}
        order by created_at desc
    `;

    return rows.map((row) => ({
        id: row.id,
        category: categoryLabels[row.category],
        title: row.title,
        description: row.description,
        read: row.is_read,
        createdAt: row.created_at.toISOString(),
    }));
}

/** Marks all unread notifications for one vendor as read. */
export async function markVendorNotificationsRead(vendorId: string) {
    await prisma.$executeRaw`
        update vendor_notifications
        set is_read = true, updated_at = now()
        where vendor_id = ${vendorId} and not is_read
    `;
}
