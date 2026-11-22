import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Vertical progress steps for an order or delivery. Steps before `current` are
 * done, `current` is in progress, the rest are pending. Pass `cancelled` to
 * grey the whole track out.
 */
export function DetailTimeline({
    steps,
    current,
    cancelled = false,
}: {
    steps: string[];
    /** Index of the step the record is sitting on. */
    current: number;
    cancelled?: boolean;
}) {
    return (
        <ol className="space-y-0">
            {steps.map((step, index) => {
                const isDone = !cancelled && index < current;
                const isCurrent = !cancelled && index === current;
                const isLast = index === steps.length - 1;

                return (
                    <li key={step} className="flex gap-3">
                        <div className="flex flex-col items-center">
                            <span
                                className={cn(
                                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                                    isDone && "bg-brand-blue text-white",
                                    isCurrent &&
                                        "bg-brand-blue/10 text-primary ring-2 ring-brand-blue dark:bg-brand-blue/20 dark:text-brand-sky",
                                    !isDone &&
                                        !isCurrent &&
                                        "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                                )}
                            >
                                {isDone ? (
                                    <Check className="h-3.5 w-3.5" />
                                ) : (
                                    index + 1
                                )}
                            </span>

                            {!isLast && (
                                <span
                                    className={cn(
                                        "my-1 w-px flex-1",
                                        isDone
                                            ? "bg-brand-blue"
                                            : "bg-slate-200 dark:bg-slate-700"
                                    )}
                                />
                            )}
                        </div>

                        <div className={cn("pb-6", isLast && "pb-0")}>
                            <p
                                className={cn(
                                    "text-sm font-medium",
                                    isDone || isCurrent
                                        ? "text-slate-900 dark:text-white"
                                        : "text-slate-400 dark:text-slate-500"
                                )}
                            >
                                {step}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {cancelled
                                    ? "Not applicable"
                                    : isDone
                                      ? "Completed"
                                      : isCurrent
                                        ? "In progress"
                                        : "Pending"}
                            </p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
