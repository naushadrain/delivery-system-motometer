import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

/**
 * Settings-style row: label and description on the left, switch on the right.
 * Wrap a group in {@link ToggleRowGroup} for the dividers.
 */
export function ToggleRow({
    id,
    name,
    label,
    description,
    defaultChecked = false,
    disabled = false,
}: {
    id: string;
    name?: string;
    label: string;
    description: string;
    defaultChecked?: boolean;
    disabled?: boolean;
}) {
    return (
        <div
            className={cn(
                "flex items-start justify-between gap-4 rounded-lg px-1 py-4 transition-colors",
                disabled
                    ? "opacity-60"
                    : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
            )}
        >
            <div className="min-w-0">
                <Label
                    htmlFor={id}
                    className={cn(
                        "text-sm font-medium text-slate-800 dark:text-slate-100",
                        !disabled && "cursor-pointer"
                    )}
                >
                    {label}
                </Label>

                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {description}
                </p>
            </div>

            <Switch
                id={id}
                name={name ?? id}
                defaultChecked={defaultChecked}
                disabled={disabled}
                className="mt-0.5 shrink-0 focus-visible:ring-brand-blue/25 data-checked:bg-brand-blue"
            />
        </div>
    );
}

export function ToggleRowGroup({ children }: { children: React.ReactNode }) {
    return (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {children}
        </div>
    );
}
