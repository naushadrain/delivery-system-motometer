"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function QuantityControl({ value, max, onChange }: { value: number; max: number; onChange: (value: number) => void }) {
    const set = (next: number) => onChange(Math.max(1, Math.min(max, Number.isFinite(next) ? next : 1)));
    return <div className="flex w-fit items-center rounded-lg border bg-background dark:bg-input/30">
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Decrease quantity" onClick={() => set(value - 1)} disabled={value <= 1}><Minus /></Button>
        <Input aria-label="Quantity" value={value} onChange={(event) => set(Number(event.target.value))} type="number" min="1" max={max} className="h-7 w-11 rounded-none border-y-0 px-1 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Increase quantity" onClick={() => set(value + 1)} disabled={value >= max}><Plus /></Button>
    </div>;
}
