import { getProductById } from "@/lib/vendor-data";
import { ProductForm } from "./product-form";

export function ProductEditPage({ id }: { id: string }) {
    return <ProductForm product={getProductById(id)} />;
}
