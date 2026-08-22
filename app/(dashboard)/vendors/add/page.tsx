"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, MapPin, ShieldCheck, Store, User } from "lucide-react";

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
import { kathmanduAreas } from "@/lib/mock-data";

const storeCategories = [
    "Groceries",
    "Electronics",
    "Home",
    "Fashion",
    "Pharmacy",
    "Restaurant",
    "Handicrafts",
    "Other",
];

const statusOptions = ["Active", "Pending", "Suspended"];

export default function AddVendorPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        // UI only — stands in for the create-vendor mutation so the button's
        // loading state is visible. Replace with the real call.
        setIsSubmitting(true);
        timer.current = setTimeout(() => setIsSubmitting(false), 1200);
    }

    return (
        <div className="w-full space-y-6">
            <FormPageHeader
                backHref="/vendors"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Vendors", href: "/vendors" },
                    { label: "Add Vendor" },
                ]}
                title="Add Vendor"
                subtitle="Register a new vendor store with owner contact, location and account details."
            />

            <form onSubmit={handleSubmit} className="space-y-5 pb-2">
                <FormSection
                    title="Store Information"
                    description="How the store appears to customers on the app."
                    icon={Store}
                >
                    <FieldGrid>
                        <Field id="vendor-name" label="Vendor Name" required>
                            <Input
                                id="vendor-name"
                                name="name"
                                placeholder="e.g. Kathmandu Mart"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="category" label="Store Category" required>
                            <Select name="category" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="category"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue placeholder="Select a category" />
                                </SelectTrigger>

                                <SelectContent>
                                    {storeCategories.map((category) => (
                                        <SelectItem key={category} value={category}>
                                            {category}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="description"
                            label="Store Description"
                            className={fullSpan}
                            hint="Shown on the store page. Keep it under 200 characters."
                        >
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="What does this store sell? Mention specialities and popular items."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Owner & Contact"
                    description="The person responsible for this vendor account."
                    icon={User}
                >
                    <FieldGrid>
                        <Field id="owner-name" label="Owner Full Name" required>
                            <Input
                                id="owner-name"
                                name="owner"
                                placeholder="e.g. Rajesh Shrestha"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="phone" label="Phone Number" required>
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                placeholder="+977 98XX XXXXX"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            id="email"
                            label="Email Address"
                            hint="Used for order summaries and payout statements."
                        >
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="owner@store.com"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            id="alt-phone"
                            label="Alternate Phone"
                            hint="Optional backup number for riders."
                        >
                            <Input
                                id="alt-phone"
                                name="altPhone"
                                type="tel"
                                placeholder="+977 98XX XXXXX"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Store Location"
                    description="Used for rider assignment and delivery area filters."
                    icon={MapPin}
                >
                    <FieldGrid>
                        <Field id="area" label="Delivery Area" required>
                            <Select name="location" disabled={isSubmitting}>
                                <SelectTrigger id="area" className={selectTriggerClass}>
                                    <SelectValue placeholder="Select an area" />
                                </SelectTrigger>

                                <SelectContent>
                                    {kathmanduAreas.map((area) => (
                                        <SelectItem key={area} value={area}>
                                            {area}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="city" label="City">
                            <Input
                                id="city"
                                name="city"
                                defaultValue="Kathmandu"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="street" label="Street / Locality">
                            <Input
                                id="street"
                                name="street"
                                placeholder="e.g. Mid-Baneshwor Road"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="landmark" label="Nearby Landmark">
                            <Input
                                id="landmark"
                                name="landmark"
                                placeholder="e.g. Opposite Shanti School"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            id="full-address"
                            label="Full Address"
                            className={fullSpan}
                            hint="Include the ward number and any directions that help riders find the door."
                        >
                            <Textarea
                                id="full-address"
                                name="address"
                                placeholder="House / building number, ward, street and any directions for riders."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Business & Documents"
                    description="Registration details verified before the store goes live."
                    icon={FileText}
                >
                    <FieldGrid>
                        <Field id="pan" label="PAN / VAT Number">
                            <Input
                                id="pan"
                                name="pan"
                                placeholder="e.g. 601234567"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="registration" label="Business Registration Number">
                            <Input
                                id="registration"
                                name="registrationNumber"
                                placeholder="e.g. 12345/078/079"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="logo" label="Store Logo" className="xl:col-start-1">
                            <FileUpload
                                id="logo"
                                name="logo"
                                accept="image/*"
                                formats="PNG or JPG, square"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                            />
                        </Field>

                        <Field id="license" label="Business License">
                            <FileUpload
                                id="license"
                                name="license"
                                accept=".pdf,image/*"
                                formats="PDF, PNG or JPG"
                                maxSize="5 MB"
                                disabled={isSubmitting}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Account & Availability"
                    description="Commission, store hours and what this vendor can do."
                    icon={ShieldCheck}
                >
                    <FieldGrid>
                        <Field id="status" label="Account Status" required>
                            <Select
                                name="status"
                                defaultValue="Pending"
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

                        <Field
                            id="commission"
                            label="Commission Rate"
                            hint="Platform cut applied to each completed order."
                        >
                            <div className="relative">
                                <Input
                                    id="commission"
                                    name="commission"
                                    type="number"
                                    min={0}
                                    max={100}
                                    step={0.5}
                                    defaultValue="10"
                                    disabled={isSubmitting}
                                    className={`${inputClass} pr-9 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                                />

                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    %
                                </span>
                            </div>
                        </Field>

                        <Field id="opening-time" label="Opening Time">
                            <Input
                                id="opening-time"
                                name="openingTime"
                                type="time"
                                defaultValue="09:00"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="closing-time" label="Closing Time">
                            <Input
                                id="closing-time"
                                name="closingTime"
                                type="time"
                                defaultValue="20:00"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>

                    <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />

                    <ToggleRowGroup>
                        <ToggleRow
                            id="sendWelcomeSms"
                            label="Send welcome SMS"
                            description="Text the owner their login details once the account is created."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="allowDeliveryRequests"
                            label="Allow delivery requests"
                            description="Let this vendor raise delivery requests from their own portal."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="featureOnHome"
                            label="Feature on app home"
                            description="Show this store in the featured section of the customer app."
                            disabled={isSubmitting}
                        />
                    </ToggleRowGroup>
                </FormSection>

                <FormActions
                    note="Fields marked * are required."
                    cancelHref="/vendors"
                    draftLabel="Save as Draft"
                    submitLabel="Create Vendor"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
