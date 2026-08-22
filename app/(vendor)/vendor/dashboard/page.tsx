import type { Metadata } from "next";

import { VendorDashboard } from "@/components/vendor/dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function Page() {
    return <VendorDashboard />;
}
