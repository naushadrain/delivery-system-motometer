import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** Label stacked above any control. */
export function FormField({
    label,
    htmlFor,
    children,
}: {
    label: string;
    htmlFor?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <Label htmlFor={htmlFor}>{label}</Label>
            {children}
        </div>
    );
}

/** Label + text input — the building block of the vendor forms. */
export function TextField({
    label,
    name,
    defaultValue,
    placeholder,
    type,
}: {
    label: string;
    name?: string;
    defaultValue?: string;
    placeholder?: string;
    type?: React.ComponentProps<"input">["type"];
}) {
    const id = `field-${(name ?? label).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    return (
        <FormField label={label} htmlFor={id}>
            <Input
                id={id}
                name={name}
                className="mt-2"
                type={type}
                defaultValue={defaultValue}
                placeholder={type === "file" ? undefined : (placeholder ?? label)}
            />
        </FormField>
    );
}

/**
 * Plain `<select>` styled to match the inputs, for the short static option
 * lists in the vendor UI (status, date range, order picker). Accepts every
 * native select prop so it can take part in a `<form>`.
 */
export function NativeSelect({
    options,
    className,
    children,
    ...props
}: React.ComponentProps<"select"> & { options?: string[] }) {
    return (
        <select
            className={cn(
                "h-8 rounded-lg border bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                className
            )}
            {...props}
        >
            {children ??
                options?.map((option) => <option key={option}>{option}</option>)}
        </select>
    );
}
