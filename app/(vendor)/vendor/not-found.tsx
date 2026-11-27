import Link from "next/link";
import { Button } from "@/components/ui/button";
import { VendorCard } from "@/components/vendor/ui/vendor-card";

export default function VendorNotFound() {
    return (
        <VendorCard className="mx-auto max-w-lg space-y-4 p-6 text-center sm:p-10">
            <p className="text-sm font-medium text-muted-foreground">404</p>
            <h1 className="text-2xl font-semibold">Page or record not found</h1>
            <p className="text-sm text-muted-foreground">The link may be out of date, or the record may no longer be available to your store.</p>
            <Button render={<Link href="/vendor/dashboard" />}>Back to Dashboard</Button>
        </VendorCard>
    );
}
