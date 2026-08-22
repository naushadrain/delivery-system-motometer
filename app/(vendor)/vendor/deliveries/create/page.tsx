import type { Metadata } from "next";

import { DeliveryCreatePage } from "@/components/vendor/pages";

export const metadata: Metadata = { title: "Request Delivery" };

export default function Page() {
    return <DeliveryCreatePage />;
}
