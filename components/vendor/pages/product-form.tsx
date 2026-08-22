import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { productCategories, type VendorProduct } from "@/lib/vendor-data";
import {
    FormField,
    NativeSelect,
    PageTitle,
    TextField,
    VendorCard,
    VendorCardHeader,
} from "@/components/vendor/ui";

/** The text inputs, in display order, filled from `product` when editing. */
function textFields(product?: VendorProduct) {
    return [
        { label: "Product Name", name: "name", value: product?.name ?? "" },
        { label: "SKU", name: "sku", value: product?.sku ?? "" },
        { label: "Price", name: "price", value: product?.price?.toString() ?? "" },
        {
            label: "Discount Price",
            name: "discountPrice",
            value: product?.discountPrice?.toString() ?? "",
        },
        {
            label: "Stock Quantity",
            name: "stock",
            value: product?.stock?.toString() ?? "",
        },
        { label: "Minimum Order Quantity", name: "minOrder", value: "1" },
        { label: "Maximum Order Quantity", name: "maxOrder", value: "10" },
        { label: "Weight", name: "weight", value: "" },
        { label: "Brand", name: "brand", value: "" },
    ];
}

/**
 * One form shared by the create and edit routes. `product` is supplied when
 * editing; leaving it out renders an empty "Add Product" form.
 */
export function ProductForm({ product }: { product?: VendorProduct }) {
    const isEdit = product !== undefined;

    return (
        <>
            <PageTitle
                title={isEdit ? "Edit Product" : "Add Product"}
                description={
                    isEdit
                        ? "Update product information and availability."
                        : "Add a new product to your Kathmandu Mart catalogue."
                }
            />

            <VendorCard className="max-w-4xl">
                <VendorCardHeader
                    title="Product Details"
                    subtitle="Fields marked with a category or status feed the storefront filters."
                />

                <CardContent className="p-6 pt-0">
                    <div className="grid gap-5 md:grid-cols-2">
                        {textFields(product).map((field) => (
                            <TextField
                                key={field.name}
                                label={field.label}
                                name={field.name}
                                defaultValue={field.value}
                            />
                        ))}

                        <FormField label="Category">
                            <NativeSelect
                                name="category"
                                className="mt-2 h-9 w-full"
                                defaultValue={product?.category}
                                options={[...productCategories]}
                            />
                        </FormField>

                        <FormField label="Status">
                            <NativeSelect
                                name="status"
                                className="mt-2 h-9 w-full"
                                defaultValue={product?.status ?? "Active"}
                                options={["Active", "Low Stock", "Out of Stock"]}
                            />
                        </FormField>

                        <div className="md:col-span-2">
                            <FormField label="Description">
                                <Textarea
                                    name="description"
                                    className="mt-2"
                                    defaultValue={product?.description}
                                    placeholder="Describe the product, its features and condition."
                                />
                            </FormField>
                        </div>

                        <TextField label="Product Image" name="image" type="file" />
                    </div>

                    <div className="mt-7 flex flex-wrap gap-2 border-t pt-6">
                        <Button>{isEdit ? "Save Changes" : "Save Product"}</Button>

                        {!isEdit && (
                            <Button variant="outline">Save &amp; Add Another</Button>
                        )}

                        <Button
                            variant="ghost"
                            render={<Link href="/vendor/products" />}
                        >
                            Cancel
                        </Button>
                    </div>
                </CardContent>
            </VendorCard>
        </>
    );
}
