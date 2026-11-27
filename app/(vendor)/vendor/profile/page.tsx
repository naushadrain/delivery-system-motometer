import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfilePage } from "@/components/vendor/pages/profile-page";
import prisma from "@/lib/dbconnect";
import { requireVendorId } from "@/lib/vendor-portal-session";

export const metadata: Metadata = { title: "Business Profile" };

export default async function Page() {
    const id = await requireVendorId();
    const vendor = await prisma.vendor.findUnique({
        where: { id },
        select: { businessName: true, ownerName: true, phone: true, address: true, city: true, district: true, storeName: true,
            storeAddress: true, openingTime: true, closingTime: true, panVatNumber: true, businessRegistrationNo: true,
            user: { select: { email: true } } },
    });
    if (!vendor) notFound();
    return <ProfilePage vendor={vendor} />;
}
