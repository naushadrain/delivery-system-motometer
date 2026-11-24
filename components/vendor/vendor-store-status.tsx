"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { statusClass } from "./ui/vendor-status";

export type VendorStoreHours = {
    openingTime: string | null;
    closingTime: string | null;
    initialTime: number;
};

const nepalClock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

function timeInMinutes(value: string | null) {
    const match = value?.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function VendorStoreStatus({ openingTime, closingTime, initialTime }: VendorStoreHours) {
    const opens = timeInMinutes(openingTime);
    const closes = timeInMinutes(closingTime);
    const hasHours = opens !== null && closes !== null && opens !== closes;
    const [now, setNow] = useState(initialTime);

    useEffect(() => {
        if (!hasHours) return;
        const timer = window.setInterval(() => setNow(Date.now()), 15_000);
        return () => window.clearInterval(timer);
    }, [hasHours]);

    const [hour, minute] = nepalClock.format(now).split(":").map(Number);
    const current = hour * 60 + minute;
    const isOpen = hasHours && (opens < closes
        ? current >= opens && current < closes
        : current >= opens || current < closes);

    return (
        <Badge role="status" variant="secondary" className={isOpen ? statusClass("Open") : undefined}>
            {hasHours ? (isOpen ? "Store open" : "Store closed") : "Hours unavailable"}
        </Badge>
    );
}
