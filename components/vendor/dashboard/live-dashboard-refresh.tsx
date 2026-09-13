"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { authFetch } from "@/lib/auth-client";

/** Keeps the server-rendered dashboard current without moving its data logic to the client. */
export function LiveDashboardRefresh() {
    const router = useRouter();

    useEffect(() => {
        const refresh = async () => {
            try {
                const response = await authFetch("/api/vendor/dashboard", { cache: "no-store" });
                if (response.ok) router.refresh();
            } catch {
                // Retain the last server-rendered dashboard during a transient network failure.
            }
        };

        const timer = window.setInterval(refresh, 10_000);
        return () => window.clearInterval(timer);
    }, [router]);

    return null;
}
