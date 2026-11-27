import { z } from "zod";
import { productTypeSchema } from "./product";

const name = z.string().trim().min(2, "Enter at least 2 characters.").max(60, "Use 60 characters or fewer.");

export const productOptionSchema = z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("type"), name, mode: productTypeSchema }),
    z.object({ kind: z.literal("category"), name }),
]);

export const productOptionSelection = z.object({
    vendorProductTypeId: z.string().trim().min(1, "Select a product type.").max(100),
    vendorProductCategoryId: z.string().trim().min(1, "Select a category.").max(100),
});

export const productOptionEditSelection = productOptionSelection.extend({
    vendorProductTypeId: productOptionSelection.shape.vendorProductTypeId.or(z.literal("")),
    vendorProductCategoryId: productOptionSelection.shape.vendorProductCategoryId.or(z.literal("")),
});

type CatalogOption = { id: string; name: string };
export type VendorProductTypeOption = CatalogOption & { mode: z.infer<typeof productTypeSchema> };
export type VendorProductOptions = {
    types: VendorProductTypeOption[];
    categories: CatalogOption[];
};
