import type { Metadata } from "next";

import { NotificationsPage } from "@/components/vendor/pages";

export const metadata: Metadata = { title: "Notifications" };

export default function Page() {
    return <NotificationsPage />;
}
