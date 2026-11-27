import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SettingsPage } from "@/components/vendor/pages/settings-page";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import { getVendorPortalSession } from "@/lib/vendor-portal-session";
import { getVendorSettings } from "@/lib/vendor-settings";

export const metadata: Metadata = { title: "Settings" };

async function SettingsContent() {
    const auth = await getVendorPortalSession();
    if (auth?.role !== "VENDOR") redirect("/login");
    return <SettingsPage initialSettings={await getVendorSettings(auth.sub)} />;
}

export default function Page() {
    return <>
        <PageTitle title="Settings" description="Manage your vendor account, store details and delivery preferences." />
        <Suspense fallback={<SectionLoading label="Loading settings" />}><SettingsContent /></Suspense>
    </>;
}
