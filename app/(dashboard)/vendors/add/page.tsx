"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Eye, EyeOff, FileText, KeyRound, MapPin, RefreshCw, ShieldCheck, Store, User } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { kathmanduAreas } from "@/lib/mock-data";
import { authFetch } from "@/lib/auth-client";
import { useRequireRole } from "@/lib/use-require-role";
import { generatePassword } from "@/lib/generate-password";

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

// Maps this form's field names to the ones /api/vendors expects, so errors
// coming back from the API can be shown under the right field.
const SERVER_FIELD_TO_LOCAL_ID: Record<string, string> = {
    name: "owner-name",
    ownerName: "owner-name",
    email: "email",
    password: "password",
    businessName: "vendor-name",
    storeName: "vendor-name",
    phone: "phone",
    address: "full-address",
    storeAddress: "full-address",
    city: "city",
    district: "area",
    panVatNumber: "pan",
    businessRegistrationNo: "registration",
    openingTime: "opening-time",
    closingTime: "closing-time",
    logo: "logo",
    registrationDocument: "license",
    status: "status",
};

export default function AddVendorPage() {
    const router = useRouter();
    const { checked } = useRequireRole(["SUPER_ADMIN"]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [licenseFile, setLicenseFile] = useState<File | null>(null);
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    function handleGeneratePassword() {
        const generated = generatePassword();
        setPassword(generated);
        setShowPassword(true);
    }

    async function handleCopyPassword() {
        if (!password) return;
        try {
            await navigator.clipboard.writeText(password);
            toast.add({ title: "Password copied", type: "success" });
        } catch {
            toast.add({
                title: "Could not copy password",
                description: "Copy it manually instead.",
                type: "error",
            });
        }
    }

    function errorFor(localId: string) {
        const serverKey = Object.entries(SERVER_FIELD_TO_LOCAL_ID).find(
            ([, id]) => id === localId
        )?.[0];
        return serverKey ? fieldErrors[serverKey]?.[0] : undefined;
    }

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setFieldErrors({});

        const raw = new FormData(event.currentTarget);
        const get = (key: string) => (raw.get(key) as string | null)?.trim() ?? "";

        const vendorName = get("name");
        const ownerName = get("owner");
        const combinedAddress = [get("street"), get("landmark"), get("address")]
            .filter(Boolean)
            .join(", ");

        const payload = new FormData();
        payload.set("name", ownerName);
        payload.set("email", get("email"));
        payload.set("password", password);
        payload.set("businessName", vendorName);
        payload.set("storeName", vendorName);
        payload.set("ownerName", ownerName);
        payload.set("phone", get("phone").replace(/[^\d+]/g, ""));
        payload.set("address", combinedAddress || get("address"));
        payload.set("storeAddress", combinedAddress || get("address"));
        payload.set("city", get("city"));
        payload.set("district", get("location"));
        if (get("pan")) payload.set("panVatNumber", get("pan"));
        if (get("registrationNumber")) payload.set("businessRegistrationNo", get("registrationNumber"));
        if (get("openingTime")) payload.set("openingTime", get("openingTime"));
        if (get("closingTime")) payload.set("closingTime", get("closingTime"));
        if (get("status")) payload.set("status", get("status").toUpperCase());

        if (logoFile) payload.set("logo", logoFile);
        if (licenseFile) payload.set("registrationDocument", licenseFile);

        setIsSubmitting(true);

        try {
            const res = await authFetch("/api/vendors", { method: "POST", body: payload });
            const data = await res.json();

            if (!res.ok) {
                if (data.errors) setFieldErrors(data.errors);
                toast.add({
                    title: "Could not create vendor",
                    description: data.message ?? "Please check the form and try again.",
                    type: "error",
                });
                return;
            }

            toast.add({
                title: "Vendor created",
                description: `${data.vendor.businessName} has been added.`,
                type: "success",
            });

            router.push("/vendors");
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
                        <Field id="vendor-name" label="Vendor Name" required error={errorFor("vendor-name")}>
                            <Input
                                id="vendor-name"
                                name="name"
                                placeholder="e.g. Kathmandu Mart"
                                required
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("vendor-name"))}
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
                        <Field id="owner-name" label="Owner Full Name" required error={errorFor("owner-name")}>
                            <Input
                                id="owner-name"
                                name="owner"
                                placeholder="e.g. Rajesh Shrestha"
                                required
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("owner-name"))}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="phone" label="Phone Number" required error={errorFor("phone")}>
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                placeholder="98XXXXXXXX"
                                required
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("phone"))}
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
                    title="Account Access"
                    description="Login credentials this vendor will use to sign in to their portal."
                    icon={KeyRound}
                >
                    <FieldGrid>
                        <Field id="email" label="Email Address" required error={errorFor("email")}>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="owner@store.com"
                                required
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("email"))}
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            id="password"
                            label="Password"
                            required
                            hint="At least 8 characters. Share this with the vendor securely."
                            error={errorFor("password")}
                        >
                            <div className="flex gap-1.5">
                                <div className="relative flex-1">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Temporary password"
                                        required
                                        minLength={8}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        disabled={isSubmitting}
                                        aria-invalid={Boolean(errorFor("password"))}
                                        className={`${inputClass} pr-9`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        disabled={isSubmitting}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-white"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={isSubmitting}
                                    onClick={handleGeneratePassword}
                                    className="h-10 shrink-0 border-slate-200 px-3 dark:border-slate-700"
                                >
                                    <RefreshCw className="h-4 w-4" />
                                    Generate
                                </Button>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    disabled={isSubmitting || !password}
                                    onClick={handleCopyPassword}
                                    aria-label="Copy password"
                                    className="h-10 w-10 shrink-0 border-slate-200 dark:border-slate-700"
                                >
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Store Location"
                    description="Used for rider assignment and delivery area filters."
                    icon={MapPin}
                >
                    <FieldGrid>
                        <Field id="area" label="Delivery Area / District" required error={errorFor("area")}>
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

                        <Field id="city" label="City" required error={errorFor("city")}>
                            <Input
                                id="city"
                                name="city"
                                defaultValue="Kathmandu"
                                required
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("city"))}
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
                            error={errorFor("full-address")}
                        >
                            <Textarea
                                id="full-address"
                                name="address"
                                placeholder="House / building number, ward, street and any directions for riders."
                                disabled={isSubmitting}
                                aria-invalid={Boolean(errorFor("full-address"))}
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
                        <Field id="pan" label="PAN / VAT Number" error={errorFor("pan")}>
                            <Input
                                id="pan"
                                name="pan"
                                placeholder="e.g. 601234567"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="registration" label="Business Registration Number" error={errorFor("registration")}>
                            <Input
                                id="registration"
                                name="registrationNumber"
                                placeholder="e.g. 12345/078/079"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="logo" label="Store Logo" className="xl:col-start-1" error={errorFor("logo")}>
                            <FileUpload
                                id="logo"
                                accept="image/png,image/jpeg,image/webp"
                                formats="PNG, JPEG or WEBP"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                                file={logoFile}
                                onFileChange={setLogoFile}
                            />
                        </Field>

                        <Field id="license" label="Business License" error={errorFor("license")}>
                            <FileUpload
                                id="license"
                                accept=".pdf,image/png,image/jpeg,image/webp"
                                formats="PDF, PNG or JPG"
                                maxSize="5 MB"
                                disabled={isSubmitting}
                                file={licenseFile}
                                onFileChange={setLicenseFile}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Account & Availability"
                    description="Store hours and initial account status."
                    icon={ShieldCheck}
                >
                    <FieldGrid>
                        <Field id="status" label="Account Status" required error={errorFor("status")}>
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

                        <Field id="opening-time" label="Opening Time" error={errorFor("opening-time")}>
                            <Input
                                id="opening-time"
                                name="openingTime"
                                type="time"
                                defaultValue="09:00"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="closing-time" label="Closing Time" error={errorFor("closing-time")}>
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
                    submitLabel="Create Vendor"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
