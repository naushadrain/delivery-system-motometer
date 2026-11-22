import Link from "next/link";
import { Check, FileClock, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Sticky footer bar for long admin forms. Buttons stack full-width on mobile
 * and sit right-aligned from `sm` up; everything is disabled while `loading`.
 */
export function FormActions({
    note,
    cancelHref,
    cancelLabel = "Cancel",
    draftLabel,
    submitLabel,
    submitLoadingLabel,
    loading = false,
}: {
    note?: string;
    cancelHref: string;
    cancelLabel?: string;
    /** Omit to hide the secondary draft button. */
    draftLabel?: string;
    submitLabel: string;
    submitLoadingLabel: string;
    loading?: boolean;
}) {
    return (
        <div className="sticky bottom-0 z-10 rounded-xl border border-slate-200 bg-white/90 p-4 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-card/90">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {note && (
                    <p className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">
                        {note}
                    </p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
                    <Button
                        variant="ghost"
                        disabled={loading}
                        render={<Link href={cancelHref} />}
                        className="h-10 w-full text-slate-600 hover:text-slate-900 sm:w-auto dark:text-slate-300 dark:hover:text-white"
                    >
                        {cancelLabel}
                    </Button>

                    {draftLabel && (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={loading}
                            className="h-10 w-full border-slate-200 sm:w-auto dark:border-slate-700"
                        >
                            <FileClock className="h-4 w-4" />
                            {draftLabel}
                        </Button>
                    )}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="h-10 w-full bg-brand-blue hover:bg-brand-blue-hover focus-visible:ring-brand-blue/30 sm:w-auto"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                {submitLoadingLabel}
                            </>
                        ) : (
                            <>
                                <Check className="h-4 w-4" />
                                {submitLabel}
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
