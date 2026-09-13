"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { authFetch } from "@/lib/auth-client";
import type { VendorProduct } from "@/lib/vendor-data";
import { FormField, NativeSelect, PageTitle, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

const categories = ["Groceries", "Beverages", "Electronics", "Home & Kitchen", "Fashion", "Beauty & Personal Care", "Pharmacy", "Baby & Kids", "Pet Supplies", "Sports & Outdoors", "Automotive", "Other"];
type Errors = Record<string, string[] | undefined>;

const productCreateClientSchema = z.object({
    name: z.string().trim().min(2, "Product name must contain at least 2 characters.").max(150),
    category: z.string().trim().min(2, "Select a category."),
    productType: z.enum(["SHOP_PRODUCT", "CUSTOMER_PROVIDED"]),
    stock: z.coerce.number().int("Stock must be a whole number.").nonnegative("Stock cannot be negative."),
    unit: z.string().trim().min(1, "Unit is required.").max(30),
    lowStockAlert: z.coerce.number().int().nonnegative("Low-stock alert cannot be negative."),
    price: z.string(),
}).superRefine((data, context) => {
    if (data.productType === "SHOP_PRODUCT") {
        const price = Number(data.price);
        if (!data.price.trim() || !Number.isInteger(price) || price < 0) {
            context.addIssue({ code: "custom", path: ["price"], message: "Enter a whole-number selling price of Rs. 0 or more." });
        }
    }
});

function ErrorText({ errors, name }: { errors: Errors; name: string }) {
    return errors[name]?.[0] ? <p className="mt-1 text-xs text-destructive">{errors[name][0]}</p> : null;
}

function Field({ label, name, errors, ...props }: React.ComponentProps<typeof Input> & { label: string; name: string; errors: Errors }) {
    return <FormField label={label} htmlFor={`product-${name}`}><Input id={`product-${name}`} name={name} className="mt-2" {...props} /><ErrorText errors={errors} name={name} /></FormField>;
}

/** Inventory form for products the shop sells and items supplied by a customer. */
export function ProductForm({ product }: { product?: VendorProduct }) {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const isEdit = product !== undefined;
    const [productType, setProductType] = useState("SHOP_PRODUCT");
    const [category, setCategory] = useState(product?.category ?? "");
    const [errors, setErrors] = useState<Errors>({});
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);
    const isCustomerProvided = productType === "CUSTOMER_PROVIDED";

    async function save(form: HTMLFormElement, addAnother = false) {
        if (isEdit) return;
        const data = new FormData(form);
        const customCategory = String(data.get("customCategory") ?? "").trim();
        if (category === "Other") data.set("category", customCategory);
        const parsed = productCreateClientSchema.safeParse({
            name: data.get("name"),
            category: data.get("category"),
            productType: data.get("productType"),
            stock: data.get("stock"),
            unit: data.get("unit"),
            lowStockAlert: data.get("lowStockAlert"),
            price: data.get("price") ?? "",
        });
        const clientErrors: Errors = parsed.success ? {} : parsed.error.flatten().fieldErrors;
        if (category === "Other" && customCategory.length < 2) clientErrors.customCategory = ["Enter a category name."];
        if (Object.keys(clientErrors).length) { setErrors(clientErrors); return; }
        setSaving(true); setErrors({}); setMessage("");
        try {
            const response = await authFetch("/api/vendor/products", { method: "POST", body: data });
            const body = await response.text();
            let result: { message?: string; errors?: Errors } = {};
            if (body) {
                try { result = JSON.parse(body) as { message?: string; errors?: Errors }; }
                catch { result = { message: "The server returned an invalid response. Please try again." }; }
            }
            if (!response.ok) { setErrors((result.errors ?? {}) as Errors); throw new Error(result.message ?? "Unable to save product."); }
            if (addAnother) { form.reset(); setProductType("SHOP_PRODUCT"); setCategory(""); setMessage("Product saved. You can add another item."); }
            else { form.reset(); router.push("/vendor/products"); router.refresh(); }
        } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to save product."); }
        finally { setSaving(false); }
    }

    function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void save(event.currentTarget); }

    return <><PageTitle title={isEdit ? "Edit Product" : "Add Product"} description="Add shop products for sale or customer-provided items to your inventory." />
        <VendorCard className="max-w-full"><VendorCardHeader title="Product Information" subtitle="Customer-provided items are recorded in stock but are never shown for sale." />
            <CardContent className="p-6 pt-0"><form ref={formRef} onSubmit={submit} noValidate>
                <div className="grid gap-5 md:grid-cols-2">
                    <FormField label="Product Type *" htmlFor="product-type"><NativeSelect id="product-type" name="productType" value={productType} onChange={(event) => setProductType(event.target.value)} className="mt-2 h-9 w-full"><option value="SHOP_PRODUCT">Shop product — sell to customers</option><option value="CUSTOMER_PROVIDED">Customer-provided — not for sale</option></NativeSelect></FormField>
                    <Field label="Product Name *" name="name" errors={errors} defaultValue={product?.name} required minLength={2} maxLength={150} placeholder="e.g. Basmati Rice 5 kg" />
                    <FormField label="Category *" htmlFor="product-category"><NativeSelect id="product-category" name="category" value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 h-9 w-full" required><option value="" disabled>Select a category</option>{categories.map((item) => <option key={item}>{item}</option>)}</NativeSelect><ErrorText errors={errors} name="category" /></FormField>
                    {category === "Other" ? <Field label="Custom Category *" name="customCategory" errors={errors} required minLength={2} maxLength={60} placeholder="Enter product category" /> : <Field label="SKU / Item Code" name="sku" errors={errors} defaultValue={product?.sku ?? ""} maxLength={60} placeholder="Optional" />}
                    <Field label="Stock Quantity *" name="stock" errors={errors} type="number" defaultValue={product?.stock ?? 0} required min="0" step="1" />
                    <Field label="Unit" name="unit" errors={errors} defaultValue="Piece" required maxLength={30} placeholder="Piece, kg, litre…" />
                    <Field label="Low Stock Alert" name="lowStockAlert" errors={errors} type="number" defaultValue="10" required min="0" step="1" />
                    {!isCustomerProvided && <><Field label="Selling Price (Rs.) *" name="price" errors={errors} type="number" required min="0" step="1" /><Field label="Discount Price (Rs.)" name="discountPrice" errors={errors} type="number" min="0" step="1" /></>}
                    <div className="md:col-span-2"><FormField label="Notes / Description" htmlFor="product-description"><Textarea id="product-description" name="description" className="mt-2" defaultValue={product?.description ?? ""} maxLength={1000} placeholder={isCustomerProvided ? "Owner/customer details, condition, or handling instructions." : "Describe the product."} /><ErrorText errors={errors} name="description" /></FormField></div>
                </div>
                {!isCustomerProvided && <div className="mt-6 rounded-lg border bg-muted/30 p-4"><p className="text-sm font-medium">Selling settings</p><div className="mt-3 flex flex-wrap gap-5"><label className="flex items-center gap-2 text-sm"><input name="publishToStorefront" type="checkbox" value="true" defaultChecked />Publish to storefront</label><label className="flex items-center gap-2 text-sm"><input name="allowCashOnDelivery" type="checkbox" value="true" defaultChecked />Allow cash on delivery</label></div></div>}
                {message && <p className="mt-4 text-sm text-destructive" role="alert">{message}</p>}
                <div className="mt-7 flex flex-wrap gap-2 border-t pt-6"><Button type="submit" disabled={saving}>{saving ? "Saving…" : isEdit ? "Save Changes" : "Save Product"}</Button>{!isEdit && <Button type="button" variant="outline" disabled={saving} onClick={() => { if (formRef.current) void save(formRef.current, true); }}>Save & Add Another</Button>}<Button variant="ghost" render={<Link href="/vendor/products" />}>Cancel</Button></div>
            </form></CardContent>
        </VendorCard>
    </>;
}
