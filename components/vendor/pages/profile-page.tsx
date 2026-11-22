import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { vendorProfile } from "@/lib/vendor-data";
import {
    PageTitle,
    TextField,
    VendorCard,
    VendorCardHeader,
    VendorStatus,
} from "@/components/vendor/ui";

/** Fields grouped so the form reads as sections rather than one long grid. */
const SECTIONS = [
    {
        title: "Business Details",
        subtitle: "Shown to customers on your storefront.",
        fields: [
            { label: "Business Name", value: vendorProfile.businessName },
            { label: "Owner Name", value: vendorProfile.owner },
            { label: "Phone", value: vendorProfile.phone },
            { label: "Email", value: vendorProfile.email },
        ],
    },
    {
        title: "Location",
        subtitle: "Where riders collect your orders.",
        fields: [
            { label: "Address", value: vendorProfile.address },
            { label: "Area", value: vendorProfile.area },
            { label: "City", value: vendorProfile.city },
            { label: "District", value: vendorProfile.district },
        ],
    },
    {
        title: "Registration",
        subtitle: "Used on invoices and tax documents.",
        fields: [
            { label: "PAN/VAT Number", value: vendorProfile.panVat },
            {
                label: "Business Registration",
                value: vendorProfile.registrationNumber,
            },
        ],
    },
    {
        title: "Opening Hours",
        subtitle: "Orders outside these hours are queued for the next day.",
        fields: [
            { label: "Opening Time", value: vendorProfile.openingTime },
            { label: "Closing Time", value: vendorProfile.closingTime },
        ],
    },
];

const initials = vendorProfile.businessName
    .split(" ")
    .map((word) => word[0])
    .join("");

/** Store avatar, name and open/closed state above the editable sections. */
function StoreIdentity() {
    return (
        <VendorCard className="max-w-4xl">
            <CardContent className="flex flex-wrap items-center gap-4 p-6">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-brand-blue text-xl font-bold text-white">
                    {initials}
                </div>

                <div className="flex-1">
                    <p className="text-lg font-bold">
                        {vendorProfile.businessName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {vendorProfile.area}, {vendorProfile.city} ·{" "}
                        {vendorProfile.openingTime}–{vendorProfile.closingTime}
                    </p>
                </div>

                <VendorStatus value={vendorProfile.storeStatus} />
            </CardContent>
        </VendorCard>
    );
}

export function ProfilePage() {
    return (
        <>
            <PageTitle
                title="Business Profile"
                description="Manage the public and operational details of your store."
                action={<Button>Save Changes</Button>}
            />

            <div className="space-y-6">
                <StoreIdentity />

                {SECTIONS.map((section) => (
                    <VendorCard key={section.title} className="max-w-4xl">
                        <VendorCardHeader
                            title={section.title}
                            subtitle={section.subtitle}
                        />

                        <CardContent className="grid gap-5 md:grid-cols-2">
                            {section.fields.map((field) => (
                                <TextField
                                    key={field.label}
                                    label={field.label}
                                    name={field.label}
                                    defaultValue={field.value}
                                />
                            ))}
                        </CardContent>
                    </VendorCard>
                ))}
            </div>
        </>
    );
}
