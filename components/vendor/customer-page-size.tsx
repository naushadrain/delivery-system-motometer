"use client";

import { NativeSelect } from "@/components/vendor/ui/form-field";

export function CustomerPageSize({ size, sizes }: { size: string; sizes: readonly string[] }) {
    return (
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <NativeSelect
                name="size"
                defaultValue={size}
                onChange={(event) => event.currentTarget.form?.requestSubmit()}
            >
                {sizes.map((option) => <option key={option}>{option}</option>)}
            </NativeSelect>
        </label>
    );
}
