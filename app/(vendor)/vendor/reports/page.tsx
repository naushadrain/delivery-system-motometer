import { Suspense } from "react";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import type { Metadata } from "next";

import { ReportsPage } from "@/components/vendor/pages/reports-page";
import { getVendorReport, readReportFilters } from "@/lib/vendor-reports";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Reports" };

async function Content({ searchParams }: Pick<PageProps<"/vendor/reports">, "searchParams">) {
    const vendorId = await requireVendorId();
    const filters = readReportFilters(await searchParams);
    const report = await getVendorReport(vendorId, filters);
    return <ReportsPage period={filters.period} report={report} />;
}

export default function Page({ searchParams }: PageProps<"/vendor/reports">) {
    return <>
        <PageTitle title="Reports" description="Track sales, orders, customers and deliveries for your store." />
        <Suspense fallback={<SectionLoading label="Loading reports" />}><Content searchParams={searchParams} /></Suspense>
    </>;
}
