import type { Metadata } from "next";

import { SettingsPage } from "@/components/vendor/pages";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
    return <SettingsPage />;
}
