import type { Metadata } from "next";

import { ProductCreatePage } from "@/components/vendor/pages";

export const metadata: Metadata = { title: "Add Product" };

export default function Page() {
    return <ProductCreatePage />;
}
