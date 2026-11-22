import { AlertCircle } from "lucide-react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Shared control skin for every field in an admin form: 40px tall, one border
 * radius, muted placeholder and the brand-blue focus ring. Compose with `cn`
 * so `aria-invalid` styling from the primitives still wins on error.
 */
const controlSurface =
    "rounded-lg border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-brand-blue focus-visible:ring-brand-blue/15 dark:border-slate-700 dark:bg-brand-panel dark:text-white dark:placeholder:text-slate-500 dark:focus-visible:border-brand-blue dark:focus-visible:ring-brand-blue/25";

/** For `<Input>`. */
export const inputClass = cn("h-10", controlSurface);

/** For `<SelectTrigger>` — adds readable placeholder contrast. */
export const selectTriggerClass = cn(
    "h-10 w-full data-placeholder:text-slate-400 dark:data-placeholder:text-slate-500",
    controlSurface
);

/** For `<Textarea>` — taller, with matching padding. */
export const textareaClass = cn("min-h-28 py-2.5", controlSurface);

/**
 * Label + control + one line of helper text or an error message.
 *
 * `error` only renders the message and swaps the helper text; validation stays
 * the caller's job, so pass `aria-invalid` to the control alongside it.
 */
export function Field({
    id,
    label,
    required = false,
    hint,
    error,
    className,
    children,
}: {
    id: string;
    label: string;
    required?: boolean;
    hint?: string;
    error?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div className={cn("space-y-2", className)}>
            <Label
                htmlFor={id}
                className="gap-1 text-sm font-medium text-slate-700 dark:text-slate-200"
            >
                {label}

                {required && (
                    <span aria-hidden="true" className="text-red-500">
                        *
                    </span>
                )}
            </Label>

            {children}

            {error ? (
                <p className="flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
                    {error}
                </p>
            ) : hint ? (
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

/**
 * One column on mobile, two from `sm` up and three on large desktops so wide
 * screens stay filled without stretching single inputs. Give a field
 * {@link fullSpan} to let it span the whole row (descriptions, addresses).
 */
export function FieldGrid({
    className,
    children,
}: {
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className={cn(
                "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
                className
            )}
        >
            {children}
        </div>
    );
}

/** Full-row span inside a {@link FieldGrid}, at every breakpoint. */
export const fullSpan = "sm:col-span-2 xl:col-span-3";

