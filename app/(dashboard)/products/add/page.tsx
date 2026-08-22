"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
import { toast } from "@/components/ui/toast";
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
import { authFetch } from "@/lib/auth-client";
import { useRequireRole } from "@/lib/use-require-role";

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

const statusOptions: { label: string; value: "ACTIVE" | "LOW_STOCK" | "OUT_OF_STOCK" }[] = [
    { label: "Active", value: "ACTIVE" },
    { label: "Low Stock", value: "LOW_STOCK" },
    { label: "Out of Stock", value: "OUT_OF_STOCK" },
];

/** Number inputs read cleaner without the browser spinners. */
const numberClass = `${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;

type ApiVendor = { id: string; businessName: string; city: string; status: string };

const SERVER_FIELD_TO_LOCAL_ID: Record<string, string> = {
    vendorId: "vendor",
    name: "product-name",
    category: "category",
    sku: "sku",
    brand: "brand",
    price: "price",
    discountPrice: "discount-price",
    taxRate: "tax-rate",
    stock: "stock",
    lowStockAlert: "low-stock-alert",
    minOrderQuantity: "min-order",
    maxOrderQuantity: "max-order",
    weightKg: "weight",
    prepTimeMinutes: "prep-time",
    status: "status",
    image: "primary-image",
    galleryImage: "gallery-image",
};

export default function AddProductPage() {
    const router = useRouter();
    const { checked } = useRequireRole(["SUPER_ADMIN"]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [primaryImage, setPrimaryImage] = useState<File | null>(null);
    const [galleryImage, setGalleryImage] = useState<File | null>(null);

    const [vendors, setVendors] = useState<ApiVendor[]>([]);
    const [vendorsLoading, setVendorsLoading] = useState(true);

    function errorFor(localId: string) {
        const serverKey = Object.entries(SERVER_FIELD_TO_LOCAL_ID).find(
            ([, id]) => id === localId
        )?.[0];
        return serverKey ? fieldErrors[serverKey]?.[0] : undefined;
    }

    useEffect(() => {
        if (!checked) return;

        let cancelled = false;

        (async () => {
            setVendorsLoading(true);
            try {
                const res = await authFetch("/api/vendors");
                const data = await res.json();
                if (res.ok && !cancelled) {
                    setVendors(data.vendors.filter((v: ApiVendor) => v.status === "ACTIVE"));
                }
            } finally {
                if (!cancelled) setVendorsLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [checked]);

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setFieldErrors({});

        const raw = new FormData(event.currentTarget);
        const payload = new FormData();

        for (const key of [
            "vendor",
            "name",
            "category",
            "sku",
            "brand",
            "unit",
            "description",
            "price",
            "discountPrice",
            "taxRate",
            "stock",
            "lowStockAlert",
            "minOrder",
            "maxOrder",
            "weight",
            "status",
            "prepTime",
        ]) {
            const value = raw.get(key);
            if (typeof value === "string" && value !== "") payload.set(key, value);
        }

        // Map local field names to the API's field names.
        const vendorId = payload.get("vendor");
        payload.delete("vendor");
        if (vendorId) payload.set("vendorId", vendorId);

        const minOrder = payload.get("minOrder");
        payload.delete("minOrder");
        if (minOrder) payload.set("minOrderQuantity", minOrder);

        const maxOrder = payload.get("maxOrder");
        payload.delete("maxOrder");
        if (maxOrder) payload.set("maxOrderQuantity", maxOrder);

        const weight = payload.get("weight");
        payload.delete("weight");
        if (weight) payload.set("weightKg", weight);

        const prepTime = payload.get("prepTime");
        payload.delete("prepTime");
        if (prepTime) payload.set("prepTimeMinutes", prepTime);

        for (const key of ["publishToStorefront", "allowCashOnDelivery", "featureOnHome", "fragile"]) {
            const value = raw.get(key);
            if (value) payload.set(key, "true");
        }

        if (primaryImage) payload.set("image", primaryImage);
        if (galleryImage) payload.set("galleryImage", galleryImage);

        setIsSubmitting(true);

        try {
            const res = await authFetch("/api/products", { method: "POST", body: payload });
            const data = await res.json();

            if (!res.ok) {
                if (data.errors) setFieldErrors(data.errors);
                toast.add({
                    title: "Could not create product",
                    description: data.message ?? "Please check the form and try again.",
                    type: "error",
                });
                return;
            }

            toast.add({
                title: "Product created",
                description: `${data.product.name} has been added.`,
                type: "success",
            });

            router.push("/products");
        } catch {
            toast.add({
                title: "Something went wrong",
                description: "Please try again in a moment.",
                type: "error",
            });
        } finally {
            setIsSubmitting(false);
        }
    }

    if (!checked) return null;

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
                        <Field id="product-name" label="Product Name" required error={errorFor("product-name")}>
                            <Input
                                id="product-name"
                                name="name"
                                placeholder="e.g. Basmati Rice 5kg"
                                required
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("product-name"))}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="vendor" label="Vendor" required error={errorFor("vendor")}>
                            <Select name="vendor" disabled={isSubmitting || vendorsLoading}>
                                <SelectTrigger id="vendor" className={selectTriggerClass}>
                                    <SelectValue
                                        placeholder={vendorsLoading ? "Loading vendors…" : "Select a vendor"}
                                    />
                                </SelectTrigger>

                                <SelectContent>
                                    {vendors.map((vendor) => (
                                        <SelectItem key={vendor.id} value={vendor.id}>
                                            {vendor.businessName} — {vendor.city}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {!vendorsLoading && vendors.length === 0 && (
                                <p className="text-xs text-slate-400">
                                    No active vendors yet — approve a vendor first.
                                </p>
                            )}
                        </Field>

                        <Field id="category" label="Category" required error={errorFor("category")}>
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
                            error={errorFor("sku")}
                        >
                            <Input
                                id="sku"
                                name="sku"
                                placeholder="e.g. KTM-RICE-5KG"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="brand" label="Brand" error={errorFor("brand")}>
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
                            error={errorFor("description")}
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
                        <Field id="price" label="Price" required error={errorFor("price")}>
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
                                    aria-invalid={Boolean(errorFor("price"))}
                                    className={`${numberClass} pl-11`}
                                />
                            </div>
                        </Field>

                        <Field
                            id="discount-price"
                            label="Discount Price"
                            hint="Leave blank if the product isn't on offer."
                            error={errorFor("discount-price")}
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

                        <Field id="tax-rate" label="Tax Rate" error={errorFor("tax-rate")}>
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
                        <Field id="stock" label="Stock Quantity" required error={errorFor("stock")}>
                            <Input
                                id="stock"
                                name="stock"
                                type="number"
                                min={0}
                                step={1}
                                placeholder="120"
                                required
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("stock"))}
                                className={numberClass}
                            />
                        </Field>

                        <Field
                            id="low-stock-alert"
                            label="Low Stock Alert"
                            hint="Flag the product once stock drops to this level."
                            error={errorFor("low-stock-alert")}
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

                        <Field id="status" label="Status" required error={errorFor("status")}>
                            <Select
                                name="status"
                                defaultValue="ACTIVE"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger id="status" className={selectTriggerClass}>
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {statusOptions.map((status) => (
                                        <SelectItem key={status.value} value={status.value}>
                                            {status.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="min-order" label="Minimum Order Quantity" error={errorFor("min-order")}>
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

                        <Field id="max-order" label="Maximum Order Quantity" error={errorFor("max-order")}>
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
                            error={errorFor("weight")}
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
                            error={errorFor("primary-image")}
                        >
                            <FileUpload
                                id="primary-image"
                                accept="image/png,image/jpeg,image/webp"
                                formats="PNG, JPEG or WEBP, square"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                                file={primaryImage}
                                onFileChange={setPrimaryImage}
                            />
                        </Field>

                        <Field
                            id="gallery-image"
                            label="Additional Image"
                            hint="Optional second angle or packaging shot."
                            error={errorFor("gallery-image")}
                        >
                            <FileUpload
                                id="gallery-image"
                                accept="image/png,image/jpeg,image/webp"
                                formats="PNG, JPEG or WEBP"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                                file={galleryImage}
                                onFileChange={setGalleryImage}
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
                            error={errorFor("prep-time")}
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
                    submitLabel="Create Product"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
