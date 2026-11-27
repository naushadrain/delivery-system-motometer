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
        select n.id, n.category, n.title, n.description, n.is_read, n.created_at
        from vendor_notifications n
        join vendors v on v.id = n.vendor_id
        where n.vendor_id = ${vendorId}
          and case n.category
            when 'ORDERS' then v."orderNotifications"
            when 'DELIVERIES' then v."deliveryNotifications"
            when 'PAYMENTS' then v."paymentNotifications"
            else true
          end
        order by n.created_at desc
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
