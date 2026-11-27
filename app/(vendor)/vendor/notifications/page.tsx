import type { Metadata } from "next";
import { NotificationsPage } from "@/components/vendor/pages/notifications-page";
import { getVendorNotifications } from "@/lib/vendor-notifications";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Notifications" };

export default async function Page() {
    return <NotificationsPage notifications={await getVendorNotifications(await requireVendorId())} />;
}
