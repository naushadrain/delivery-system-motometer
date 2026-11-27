import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { DetailField, PageTitle, VendorCard, VendorCardHeader } from "@/components/vendor/ui";

export function ProfilePage({ vendor }: { vendor: {
    businessName: string; ownerName: string; phone: string; address: string; city: string; district: string;
    storeName: string; storeAddress: string; openingTime: string | null; closingTime: string | null;
    panVatNumber: string | null; businessRegistrationNo: string | null; user: { email: string };
} }) {
    const sections = [
        { title: "Business Details", fields: [["Business Name", vendor.businessName], ["Owner Name", vendor.ownerName],
            ["Phone", vendor.phone], ["Email", vendor.user.email], ["Business Address", vendor.address], ["City", vendor.city], ["District", vendor.district]] },
        { title: "Store Details", fields: [["Store Name", vendor.storeName], ["Pickup Address", vendor.storeAddress],
            ["Opening Time", vendor.openingTime], ["Closing Time", vendor.closingTime]] },
        { title: "Registration", fields: [["PAN/VAT Number", vendor.panVatNumber], ["Business Registration", vendor.businessRegistrationNo]] },
    ];

    return (
        <>
            <PageTitle title="Business Profile" description={vendor.businessName}
                action={<Button render={<Link href="/vendor/settings" />}>Edit in Settings</Button>} />
            <div className="space-y-6">
                {sections.map(({ title, fields }) => (
                    <VendorCard key={title} className="max-w-4xl">
                        <VendorCardHeader title={title} />
                        <CardContent className="grid gap-5 md:grid-cols-2">
                            {fields.map(([label, value]) => <DetailField key={label} label={label ?? ""}>{value || "—"}</DetailField>)}
                        </CardContent>
                    </VendorCard>
                ))}
            </div>
        </>
    );
}
