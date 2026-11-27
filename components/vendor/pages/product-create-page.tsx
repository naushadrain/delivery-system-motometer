import type { VendorProductOptions } from "@/lib/validations/product-options";
import { ProductForm } from "./product-form";

export function ProductCreatePage({ options }: { options: VendorProductOptions }) {
    return <ProductForm savedOptions={options} />;
}
