import type { Metadata } from "next";

import { CustomersPage } from "@/components/vendor/pages";
import { getVendorCustomers, readCustomerFilters, requireCustomerVendorId } from "@/lib/vendor-customers";

export const metadata: Metadata = { title: "Customers" };

export default async function Page({
    searchParams,
}: PageProps<"/vendor/customers">) {
    const vendorId = await requireCustomerVendorId();
    const filters = readCustomerFilters(await searchParams);
    const directory = await getVendorCustomers(vendorId, filters);

    return <CustomersPage directory={directory} filters={filters} />;
}
