import type { Metadata } from "next";

import { ReportsPage } from "@/components/vendor/pages/reports-page";
import { getVendorReport, readReportFilters } from "@/lib/vendor-reports";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Reports" };

export default async function Page({ searchParams }: PageProps<"/vendor/reports">) {
    const vendorId = await requireVendorId();
    const filters = readReportFilters(await searchParams);
    const report = await getVendorReport(vendorId, filters);
    return <ReportsPage period={filters.period} report={report} />;
}
