import type { Metadata } from "next";

import { VendorShell } from "@/components/vendor/vendor-shell";
import { VendorQueryProvider } from "@/providers/vendor-query-provider";
import { requireVendorStore } from "@/lib/vendor-portal-session";

export const metadata: Metadata = {
    title: {
        default: "Vendor Portal · BAK Capitals Nepal",
        template: "%s · MOTOMETER Vendor",
    },
    description: "Manage orders, products, customers and deliveries for your store on BAK Capitals Nepal.",
};

export default async function VendorLayout({ children }: LayoutProps<"/vendor">) {
    const { id, ...storeHours } = await requireVendorStore();
    return (
        <VendorQueryProvider key={id}>
            <VendorShell storeHours={storeHours}>{children}</VendorShell>
        </VendorQueryProvider>
    );
}
