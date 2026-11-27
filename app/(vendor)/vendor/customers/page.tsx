import { Suspense } from "react";
import { PageTitle } from "@/components/vendor/ui/page-title";
import { SectionLoading } from "@/components/vendor/ui/section-loading";
import type { Metadata } from "next";

import { CustomersPage } from "@/components/vendor/pages";
import { getVendorCustomers, readCustomerFilters, requireCustomerVendorId } from "@/lib/vendor-customers";

export const metadata: Metadata = { title: "Customers" };

async function Content({
    searchParams,
}: Pick<PageProps<"/vendor/customers">, "searchParams">) {
    const vendorId = await requireCustomerVendorId();
    const filters = readCustomerFilters(await searchParams);
    const directory = await getVendorCustomers(vendorId, filters);

    return <CustomersPage directory={directory} filters={filters} />;
}

export default function Page({ searchParams }: PageProps<"/vendor/customers">) {
    return <>
        <PageTitle title="Customers" description="View the customers who have ordered from your store." />
        <Suspense fallback={<SectionLoading label="Loading customers" />}><Content searchParams={searchParams} /></Suspense>
    </>;
}
