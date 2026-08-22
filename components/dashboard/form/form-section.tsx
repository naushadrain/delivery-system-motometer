import { type LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * A titled card grouping related fields: icon chip, strong title, muted
 * description, then a divider before the fields. Padding is driven by the
 * card's own `--card-spacing` token — 20px on mobile, 24px from `sm` up.
 */
export function FormSection({
    title,
    description,
    icon: Icon,
    className,
    children,
}: {
    title: string;
    description: string;
    icon: LucideIcon;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <Card
            className={cn(
                "gap-0 rounded-xl border border-slate-200 bg-white shadow-sm ring-0 [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)] dark:border-slate-800 dark:bg-[#111C2E]",
                className
            )}
        >
            <CardHeader className="border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2A6CE7]/10 text-[#2A6CE7] dark:bg-[#2A6CE7]/15 dark:text-[#6BA5FF]">
                        <Icon className="h-[18px] w-[18px]" />
                    </span>

                    <div className="min-w-0">
                        <CardTitle className="text-[15px] font-semibold text-slate-900 dark:text-white">
                            {title}
                        </CardTitle>

                        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {description}
                        </p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-(--card-spacing)">{children}</CardContent>
        </Card>
    );
}
