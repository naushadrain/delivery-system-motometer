import type { Metadata } from "next";

import { CreateOrderForm } from "@/components/vendor/orders/create-order-form";

export const metadata: Metadata = { title: "Create Order" };

export default function Page() {
    return <CreateOrderForm />;
}
