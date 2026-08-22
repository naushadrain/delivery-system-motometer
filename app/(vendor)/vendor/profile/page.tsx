import type { Metadata } from "next";

import { ProfilePage } from "@/components/vendor/pages";

export const metadata: Metadata = { title: "Business Profile" };

export default function Page() {
    return <ProfilePage />;
}
