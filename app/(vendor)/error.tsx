"use client";

import { Button } from "@/components/ui/button";

export default function VendorPortalError({ retry }: { retry: () => void }) {
    return (
        <section className="mx-auto grid max-w-md gap-4 px-6 py-16 text-center">
            <h1 className="text-2xl font-semibold">Vendor portal temporarily unavailable</h1>
            <p className="text-sm text-muted-foreground">Try loading the page again.</p>
            <Button className="justify-self-center" onClick={retry}>Try again</Button>
        </section>
    );
}
