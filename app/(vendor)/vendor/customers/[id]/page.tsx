import type { Metadata } from "next";

import { CustomerDetailsPage } from "@/components/vendor/pages";
import { getVendorCustomer, requireCustomerVendorId } from "@/lib/vendor-customers";

export const metadata: Metadata = { title: "Customer Details" };

export default async function Page({
    params,
}: PageProps<"/vendor/customers/[id]">) {
    const { id } = await params;
    const vendorId = await requireCustomerVendorId();
    const { customer, orders } = await getVendorCustomer(vendorId, id);
    return <CustomerDetailsPage customer={customer} orders={orders} />;
}
