import type { Metadata } from "next";

import { CustomerDetailsPage } from "@/components/vendor/pages";
import { getCustomerById } from "@/lib/vendor-data";

export async function generateMetadata({
    params,
}: PageProps<"/vendor/customers/[id]">): Promise<Metadata> {
    const { id } = await params;
    return { title: getCustomerById(id).name };
}

export default async function Page({
    params,
}: PageProps<"/vendor/customers/[id]">) {
    const { id } = await params;
    return <CustomerDetailsPage id={id} />;
}
