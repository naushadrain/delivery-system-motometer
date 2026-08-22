"use client";

import { useEffect, useRef, useState } from "react";
import { Boxes, Eye, ImageIcon, Package, Tag } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
    Field,
    FieldGrid,
    FileUpload,
    FormActions,
    FormPageHeader,
    FormSection,
    ToggleRow,
    ToggleRowGroup,
    fullSpan,
    inputClass,
    selectTriggerClass,
    textareaClass,
} from "@/components/dashboard/form";
import { vendors } from "@/lib/mock-data";

const productCategories = [
    "Groceries",
    "Electronics",
    "Home",
    "Fashion",
    "Pharmacy",
    "Restaurant",
    "Handicrafts",
    "Other",
];

const units = ["Piece", "Pack", "Kilogram", "Litre", "Dozen"];
const statusOptions = ["Active", "Low Stock", "Out of Stock"];

/** Number inputs read cleaner without the browser spinners. */
const numberClass = `${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;

export default function AddProductPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        // UI only — stands in for the create-product mutation so the button's
        // loading state is visible. Replace with the real call.
        setIsSubmitting(true);
        timer.current = setTimeout(() => setIsSubmitting(false), 1200);
    }

    return (
        <div className="w-full space-y-6">
            <FormPageHeader
                backHref="/products"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Products", href: "/products" },
                    { label: "Add Product" },
                ]}
                title="Add Product"
                subtitle="List a product on behalf of a vendor with pricing, stock and images."
            />

            <form onSubmit={handleSubmit} className="space-y-5 pb-2">
                <FormSection
                    title="Product Information"
                    description="What the product is and which vendor sells it."
                    icon={Package}
                >
                    <FieldGrid>
                        <Field id="product-name" label="Product Name" required>
                            <Input
                                id="product-name"
                                name="name"
                                placeholder="e.g. Basmati Rice 5kg"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="vendor" label="Vendor" required>
                            <Select name="vendor" disabled={isSubmitting}>
                                <SelectTrigger id="vendor" className={selectTriggerClass}>
                                    <SelectValue placeholder="Select a vendor" />
                                </SelectTrigger>

                                <SelectContent>
                                    {vendors.map((vendor) => (
                                        <SelectItem key={vendor.id} value={vendor.name}>
                                            {vendor.name} — {vendor.location}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="category" label="Category" required>
                            <Select name="category" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="category"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>

                                <SelectContent>
                                    {productCategories.map((category) => (
                                        <SelectItem key={category} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="sku"
                            label="SKU"
                            hint="Leave blank to generate one automatically."
                        >
                            <Input
                                id="sku"
                                name="sku"
                                placeholder="e.g. KTM-RICE-5KG"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="brand" label="Brand">
                            <Input
                                id="brand"
                                name="brand"
                                placeholder="e.g. Himalayan Harvest"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="unit" label="Selling Unit">
                            <Select
                                name="unit"
                                defaultValue="Piece"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger id="unit" className={selectTriggerClass}>
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {units.map((unit) => (
                                        <SelectItem key={unit} value={unit}>
                                            {unit}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="description"
                            label="Description"
                            className={fullSpan}
                            hint="Shown on the product page. Mention size, contents and condition."
                        >
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="Describe the product, its features and what's included."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Pricing"
                    description="What the customer pays, before delivery charges."
                    icon={Tag}
                >
                    <FieldGrid>
                        <Field id="price" label="Price" required>
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    Rs.
                                </span>

                                <Input
                                    id="price"
                                    name="price"
                                    type="number"
                                    min={0}
                                    step={10}
                                    placeholder="850"
                                    required
                                    disabled={isSubmitting}
                                    className={`${numberClass} pl-11`}
                                />
                            </div>
                        </Field>

                        <Field
                            id="discount-price"
                            label="Discount Price"
                            hint="Leave blank if the product isn't on offer."
                        >
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    Rs.
                                </span>

                                <Input
                                    id="discount-price"
                                    name="discountPrice"
                                    type="number"
                                    min={0}
                                    step={10}
                                    disabled={isSubmitting}
                                    className={`${numberClass} pl-11`}
                                />
                            </div>
                        </Field>

                        <Field id="tax-rate" label="Tax Rate">
                            <div className="relative">
                                <Input
                                    id="tax-rate"
                                    name="taxRate"
                                    type="number"
                                    min={0}
                                    max={100}
                                    step={0.5}
                                    defaultValue="13"
                                    disabled={isSubmitting}
                                    className={`${numberClass} pr-9`}
                                />

                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    %
                                </span>
                            </div>
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Inventory"
                    description="Stock on hand and the order limits shown to customers."
                    icon={Boxes}
                >
                    <FieldGrid>
                        <Field id="stock" label="Stock Quantity" required>
                            <Input
                                id="stock"
                                name="stock"
                                type="number"
                                min={0}
                                step={1}
                                placeholder="120"
                                required
                                disabled={isSubmitting}
                                className={numberClass}
                            />
                        </Field>

                        <Field
                            id="low-stock-alert"
                            label="Low Stock Alert"
                            hint="Flag the product once stock drops to this level."
                        >
                            <Input
                                id="low-stock-alert"
                                name="lowStockAlert"
                                type="number"
                                min={0}
                                step={1}
                                defaultValue="10"
                                disabled={isSubmitting}
                                className={numberClass}
                            />
                        </Field>

                        <Field id="status" label="Status" required>
                            <Select
                                name="status"
                                defaultValue="Active"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger id="status" className={selectTriggerClass}>
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {statusOptions.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="min-order" label="Minimum Order Quantity">
                            <Input
                                id="min-order"
                                name="minOrder"
                                type="number"
                                min={1}
                                step={1}
                                defaultValue="1"
                                disabled={isSubmitting}
                                className={numberClass}
                            />
                        </Field>

                        <Field id="max-order" label="Maximum Order Quantity">
                            <Input
                                id="max-order"
                                name="maxOrder"
                                type="number"
                                min={1}
                                step={1}
                                defaultValue="10"
                                disabled={isSubmitting}
                                className={numberClass}
                            />
                        </Field>

                        <Field
                            id="weight"
                            label="Weight"
                            hint="Used to pick a bike or a van for delivery."
                        >
                            <div className="relative">
                                <Input
                                    id="weight"
                                    name="weight"
                                    type="number"
                                    min={0}
                                    step={0.1}
                                    placeholder="5"
                                    disabled={isSubmitting}
                                    className={`${numberClass} pr-11`}
                                />

                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    kg
                                </span>
                            </div>
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Media"
                    description="Images shown on the product page and in search results."
                    icon={ImageIcon}
                >
                    <FieldGrid>
                        <Field
                            id="primary-image"
                            label="Primary Image"
                            hint="The thumbnail customers see in listings."
                        >
                            <FileUpload
                                id="primary-image"
                                name="image"
                                accept="image/*"
                                formats="PNG or JPG, square"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                            />
                        </Field>

                        <Field
                            id="gallery-image"
                            label="Additional Image"
                            hint="Optional second angle or packaging shot."
                        >
                            <FileUpload
                                id="gallery-image"
                                name="galleryImage"
                                accept="image/*"
                                formats="PNG or JPG"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Visibility & Handling"
                    description="How this product behaves on the storefront and in dispatch."
                    icon={Eye}
                >
                    <FieldGrid>
                        <Field
                            id="prep-time"
                            label="Preparation Time"
                            hint="Minutes the vendor needs before a rider can collect."
                        >
                            <div className="relative">
                                <Input
                                    id="prep-time"
                                    name="prepTime"
                                    type="number"
                                    min={0}
                                    step={5}
                                    defaultValue="15"
                                    disabled={isSubmitting}
                                    className={`${numberClass} pr-14`}
                                />

                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    mins
                                </span>
                            </div>
                        </Field>
                    </FieldGrid>

                    <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />

                    <ToggleRowGroup>
                        <ToggleRow
                            id="publishToStorefront"
                            label="Publish to storefront"
                            description="Make the product buyable as soon as it's created."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="allowCashOnDelivery"
                            label="Allow cash on delivery"
                            description="Let customers pay for this product when it arrives."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="featureOnHome"
                            label="Feature on app home"
                            description="Show this product in the featured carousel."
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="fragile"
                            label="Fragile — handle with care"
                            description="Warn riders to pack and carry this product carefully."
                            disabled={isSubmitting}
                        />
                    </ToggleRowGroup>
                </FormSection>

                <FormActions
                    note="Fields marked * are required."
                    cancelHref="/products"
                    draftLabel="Save as Draft"
                    submitLabel="Create Product"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
