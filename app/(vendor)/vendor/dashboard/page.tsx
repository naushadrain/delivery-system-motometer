import type { Metadata } from "next";
import { VendorDashboard } from "@/components/vendor/dashboard/vendor-dashboard";
import { requireVendorStore } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Page() {
    const { id, businessName } = await requireVendorStore();
    return <VendorDashboard businessName={businessName} vendorId={id} />;
}
