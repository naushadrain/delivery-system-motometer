"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type ComponentProps, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField, NativeSelect, PageTitle, VendorCard, VendorCardHeader } from "@/components/vendor/ui";
import { authFetch } from "@/lib/auth-client";
import { vendorProductFieldsSchema } from "@/lib/validations/product";
import { productOptionEditSelection, productOptionSchema, productOptionSelection, type VendorProductOptions } from "@/lib/validations/product-options";
import type { Product } from "@/lib/generated/prisma/client";

const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";
type Errors = Record<string, string[] | undefined>;
type EditableProduct = Pick<Product,
    "id" | "name" | "category" | "productType" | "vendorProductTypeId" | "vendorProductCategoryId" |
    "sku" | "brand" | "unit" | "stock" | "lowStockAlert" | "weightKg" | "prepTimeMinutes" |
    "price" | "discountPrice" | "taxRate" | "minOrderQuantity" | "maxOrderQuantity" |
    "description" | "fragile" | "publishToStorefront" | "allowCashOnDelivery"
>;

function FieldError({ errors, name }: { errors: Errors; name: string }) {
    const message = errors[name]?.[0];
    return message ? <p id={`product-${name}-error`} className="mt-1 text-xs text-destructive">{message}</p> : null;
}

function Field({ label, name, errors, ...props }: ComponentProps<typeof Input> & {
    label: string;
    name: string;
    errors: Errors;
}) {
    const invalid = Boolean(errors[name]?.length);
    return (
        <FormField label={label} htmlFor={`product-${name}`}>
            <Input
                id={`product-${name}`}
                name={name}
                aria-invalid={invalid}
                aria-describedby={invalid ? `product-${name}-error` : undefined}
                className="mt-2"
                {...props}
            />
            <FieldError errors={errors} name={name} />
        </FormField>
    );
}

export function ProductForm({ product, savedOptions }: { product?: EditableProduct; savedOptions: VendorProductOptions }) {
    const router = useRouter();
    const inFlight = useRef(false);
    const isEdit = product !== undefined;
    const [options, setOptions] = useState(savedOptions);
    const [typeId, setTypeId] = useState(product?.vendorProductTypeId ?? "");
    const [categoryId, setCategoryId] = useState(product?.vendorProductCategoryId ?? "");
    const [adding, setAdding] = useState<"type" | "category" | null>(null);
    const [optionError, setOptionError] = useState("");
    const [savingOption, setSavingOption] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const [failure, setFailure] = useState("");
    const [success, setSuccess] = useState(false);
    const [saving, setSaving] = useState(false);
    const productType = options.types.find((option) => option.id === typeId)?.mode ?? (typeId === "" ? product?.productType : undefined);
    const isCustomerProvided = productType === "CUSTOMER_PROVIDED";
    const legacyType = product && !product.vendorProductTypeId
        ? product.productType === "CUSTOMER_PROVIDED" ? "Customer-provided item" : "Shop product"
        : undefined;
    const legacyCategory = product && !product.vendorProductCategoryId ? product.category : undefined;

    function openOption(kind: "type" | "category") {
        setOptionError("");
        setAdding(kind);
    }

    async function saveOption(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!adding || savingOption) return;
        const form = new FormData(event.currentTarget);
        const parsed = productOptionSchema.safeParse({ kind: adding, name: form.get("optionName"), mode: form.get("mode") });
        if (!parsed.success) {
            setOptionError(parsed.error.issues[0].message);
            return;
        }

        setSavingOption(true);
        setOptionError("");
        try {
            const response = await authFetch("/api/vendor/product-options", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(parsed.data),
            });
            const result: { message?: string; option?: VendorProductOptions["types"][number] | VendorProductOptions["categories"][number] } =
                await response.json().catch(() => ({}));
            const option = result.option;
            if (!response.ok || !option) throw new Error(result.message ?? "Unable to save this option.");

            if ("mode" in option) {
                setOptions((current) => ({ ...current, types: [...current.types, option] }));
                setTypeId(option.id);
            } else {
                setOptions((current) => ({ ...current, categories: [...current.categories, option] }));
                setCategoryId(option.id);
            }
            setErrors((current) => ({ ...current, [adding === "type" ? "vendorProductTypeId" : "vendorProductCategoryId"]: undefined }));
            setAdding(null);
        } catch (error) {
            setOptionError(error instanceof Error ? error.message : "Unable to save this option.");
        } finally {
            setSavingOption(false);
        }
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (inFlight.current) return;

        const form = event.currentTarget;
        const submitter = (event.nativeEvent as SubmitEvent).submitter;
        const addAnother = submitter instanceof HTMLButtonElement && submitter.value === "add-another";
        const data = new FormData(form);
        const selection = (isEdit ? productOptionEditSelection : productOptionSelection).safeParse(Object.fromEntries(data));
        const category = options.categories.find((option) => option.id === categoryId)?.name ?? (categoryId === "" ? legacyCategory : undefined);

        setSuccess(false);
        setFailure("");
        if (!selection.success || !productType || category === undefined) {
            setErrors({
                ...(!productType && { vendorProductTypeId: ["Select or add a product type."] }),
                ...(category === undefined && { vendorProductCategoryId: ["Select or add a category."] }),
                ...(selection.success ? {} : selection.error.flatten().fieldErrors),
            });
            setFailure("Choose a product type and category.");
            return;
        }
        const parsedFields = vendorProductFieldsSchema.safeParse({
            ...Object.fromEntries(data),
            productType,
            category,
        });
        if (!parsedFields.success) {
            setErrors(parsedFields.error.flatten().fieldErrors);
            setFailure("Please correct the highlighted fields.");
            return;
        }

        inFlight.current = true;
        setSaving(true);
        setErrors({});
        try {
            const response = await authFetch(product ? `/api/vendor/products/${product.id}` : "/api/vendor/products", {
                method: product ? "PATCH" : "POST",
                body: data,
            });
            const result: { message?: string; errors?: Errors; product?: { id: string } } = await response.json().catch(() => ({}));
            if (!response.ok || !result.product?.id) {
                setErrors(result.errors ?? {});
                throw new Error(result.message ?? "Unable to save the product. Please try again.");
            }

            if (addAnother) {
                form.reset();
                setTypeId("");
                setCategoryId("");
                setSuccess(true);
            } else {
                router.push("/vendor/products");
                router.refresh();
                return;
            }
        } catch (error) {
            setFailure(error instanceof Error ? error.message : "Unable to save the product. Please try again.");
        } finally {
            inFlight.current = false;
            setSaving(false);
        }
    }

    return (
        <>
            <PageTitle
                title={isEdit ? "Edit Product" : "Add Product"}
                description={isEdit ? "Update the product details in your inventory." : "Add shop products or customer-provided items to your inventory."}
            />
            <VendorCard>
                <VendorCardHeader title="Product information" />
                <CardContent>
                    <form onSubmit={submit} noValidate>
                        <fieldset disabled={saving} className="space-y-6">
                            <div className={grid}>
                                <FormField label="Product type *" htmlFor="product-type">
                                    <NativeSelect id="product-type" name="vendorProductTypeId" value={typeId} onChange={(event) => setTypeId(event.target.value)} className="mt-2 w-full" aria-invalid={Boolean(errors.vendorProductTypeId)} aria-describedby={errors.vendorProductTypeId ? "product-vendorProductTypeId-error" : undefined} required>
                                        <option value="" disabled={!legacyType}>{legacyType ?? (options.types.length ? "Select a product type" : "Add your first product type")}</option>
                                        {options.types.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                                    </NativeSelect>
                                    <Button type="button" variant="link" size="sm" className="mt-1 px-0" onClick={() => openOption("type")}>Add product type</Button>
                                    <FieldError errors={errors} name="vendorProductTypeId" />
                                </FormField>
                                <Field label="Product name *" name="name" errors={errors} defaultValue={product?.name} required placeholder="e.g. Basmati Rice 5 kg" />
                                <FormField label="Category *" htmlFor="product-category">
                                    <NativeSelect
                                        id="product-category"
                                        name="vendorProductCategoryId"
                                        value={categoryId}
                                        onChange={(event) => setCategoryId(event.target.value)}
                                        className="mt-2 w-full"
                                        aria-invalid={Boolean(errors.vendorProductCategoryId)}
                                        aria-describedby={errors.vendorProductCategoryId ? "product-vendorProductCategoryId-error" : undefined}
                                        required
                                    >
                                        <option value="" disabled={legacyCategory === undefined}>{legacyCategory ?? (options.categories.length ? "Select a category" : "Add your first category")}</option>
                                        {options.categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                                    </NativeSelect>
                                    <Button type="button" variant="link" size="sm" className="mt-1 px-0" onClick={() => openOption("category")}>Add category</Button>
                                    <FieldError errors={errors} name="vendorProductCategoryId" />
                                </FormField>
                                <Field label="SKU / Item code" name="sku" errors={errors} defaultValue={product?.sku ?? ""} maxLength={60} />
                                <Field label="Brand" name="brand" errors={errors} defaultValue={product?.brand ?? ""} maxLength={80} />
                                <Field label="Unit *" name="unit" errors={errors} defaultValue={product?.unit ?? "Piece"} maxLength={30} required />
                                <Field label="Stock quantity *" name="stock" errors={errors} type="number" defaultValue={product?.stock ?? 0} min={0} step={1} required />
                                <Field label="Low-stock alert" name="lowStockAlert" errors={errors} type="number" defaultValue={product?.lowStockAlert ?? 10} min={0} step={1} />
                                <Field label="Weight (kg)" name="weightKg" errors={errors} type="number" defaultValue={product?.weightKg ?? ""} min={0} step="any" />
                                <Field label="Preparation time (minutes)" name="prepTimeMinutes" errors={errors} type="number" defaultValue={product?.prepTimeMinutes ?? 15} min={0} step={1} />
                                {!isCustomerProvided && (
                                    <>
                                        <Field label="Selling price (Rs.) *" name="price" errors={errors} type="number" defaultValue={product?.price} min={0} step={1} required />
                                        <Field label="Discount price (Rs.)" name="discountPrice" errors={errors} type="number" defaultValue={product?.discountPrice ?? ""} min={0} step={1} />
                                        <Field label="Tax rate (%)" name="taxRate" errors={errors} type="number" defaultValue={product?.taxRate ?? 13} min={0} max={100} step="any" />
                                        <Field label="Minimum order quantity" name="minOrderQuantity" errors={errors} type="number" defaultValue={product?.minOrderQuantity ?? 1} min={1} step={1} />
                                        <Field label="Maximum order quantity" name="maxOrderQuantity" errors={errors} type="number" defaultValue={product?.maxOrderQuantity ?? 10} min={1} step={1} />
                                    </>
                                )}
                            </div>

                            <FormField label="Notes / Description" htmlFor="product-description">
                                <Textarea
                                    id="product-description"
                                    name="description"
                                    defaultValue={product?.description ?? ""}
                                    maxLength={1000}
                                    aria-invalid={Boolean(errors.description)}
                                    aria-describedby={errors.description ? "product-description-error" : undefined}
                                    className="mt-2"
                                />
                                <FieldError errors={errors} name="description" />
                            </FormField>

                            <div className={`${grid} rounded-lg border bg-muted/30 p-4`}>
                                <label className="flex items-center gap-2 text-sm">
                                    <input name="fragile" type="checkbox" value="true" defaultChecked={product?.fragile} />
                                    Fragile item
                                </label>
                                {!isCustomerProvided && (
                                    <>
                                        <label className="flex items-center gap-2 text-sm">
                                            <input name="publishToStorefront" type="checkbox" value="true" defaultChecked={product?.publishToStorefront ?? true} />
                                            Publish to storefront
                                        </label>
                                        <label className="flex items-center gap-2 text-sm">
                                            <input name="allowCashOnDelivery" type="checkbox" value="true" defaultChecked={product?.allowCashOnDelivery ?? true} />
                                            Allow cash on delivery
                                        </label>
                                    </>
                                )}
                            </div>
                        </fieldset>

                        {failure && <p className="mt-4 text-sm text-destructive" role="alert">{failure}</p>}
                        {success && <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-400" role="status">Product saved. You can add another item.</p>}
                        <div className="mt-6 flex flex-wrap gap-2 border-t pt-5">
                            <Button type="submit" disabled={saving}>{saving ? "Saving…" : isEdit ? "Save Changes" : "Save Product"}</Button>
                            {!isEdit && <Button type="submit" value="add-another" variant="outline" disabled={saving}>Save & Add Another</Button>}
                            <Button variant="ghost" render={<Link href="/vendor/products" />}>Cancel</Button>
                        </div>
                    </form>
                </CardContent>
            </VendorCard>
            <Dialog open={adding !== null} onOpenChange={(open) => { if (!open && !savingOption) setAdding(null); }}>
                {adding && (
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{adding === "type" ? "Add product type" : "Add category"}</DialogTitle>
                            <DialogDescription>This option will be available in your product catalog.</DialogDescription>
                        </DialogHeader>
                        <form className="space-y-4" onSubmit={saveOption}>
                            <Field label="Name" name="optionName" errors={{}} maxLength={60} required />
                            {adding === "type" && (
                                <FormField label="Selling rules" htmlFor="option-mode">
                                    <NativeSelect id="option-mode" name="mode" className="mt-2 w-full">
                                        <option value="SHOP_PRODUCT">Shop product for sale</option>
                                        <option value="CUSTOMER_PROVIDED">Customer-provided item, inventory only</option>
                                    </NativeSelect>
                                </FormField>
                            )}
                            {optionError && <p className="text-sm text-destructive" role="alert">{optionError}</p>}
                            <DialogFooter>
                                <Button type="button" variant="outline" disabled={savingOption} onClick={() => setAdding(null)}>Cancel</Button>
                                <Button type="submit" disabled={savingOption}>{savingOption ? "Saving…" : "Save"}</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                )}
            </Dialog>
        </>
    );
}
