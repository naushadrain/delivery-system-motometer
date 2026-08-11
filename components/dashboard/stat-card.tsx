import { type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export interface StatCardProps {
    title: string;
    value: string;
    change?: string;
    changeTone?: "positive" | "negative" | "neutral";
    description?: string;
    icon: LucideIcon;
    iconBg: string;
    iconColor: string;
}

const changeToneClasses: Record<
    NonNullable<StatCardProps["changeTone"]>,
    string
> = {
    positive: "text-green-600 dark:text-green-400",
    negative: "text-red-600 dark:text-red-400",
    neutral: "text-slate-500 dark:text-slate-400",
};

export function StatCard({
    title,
    value,
    change,
    changeTone = "positive",
    description,
    icon: Icon,
    iconBg,
    iconColor,
}: StatCardProps) {
    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardContent className="p-5">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            {title}
                        </p>

                        <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                            {value}
                        </h3>
                    </div>

                    <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                    >
                        <Icon className={`h-5 w-5 ${iconColor}`} />
                    </div>
                </div>

                {(change || description) && (
                    <div className="mt-4 flex items-center gap-1 text-xs">
                        {change && (
                            <span
                                className={`font-semibold ${changeToneClasses[changeTone]}`}
                            >
                                {change}
                            </span>
                        )}

                        {description && (
                            <span className="text-slate-400">
                                {description}
                            </span>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
