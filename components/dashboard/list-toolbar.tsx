"use client";

import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export interface ListFilter {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
}

export function ListToolbar({
    search,
    onSearchChange,
    searchPlaceholder = "Search...",
    filters = [],
}: {
    search: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder?: string;
    filters?: ListFilter[];
}) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <Input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="h-9 pl-9"
                />
            </div>

            {filters.map((filter) => (
                <Select
                    key={filter.label}
                    value={filter.value}
                    onValueChange={(value) =>
                        filter.onChange(value as string)
                    }
                >
                    <SelectTrigger className="h-9 w-full sm:w-[160px]">
                        <SelectValue placeholder={filter.label} />
                    </SelectTrigger>

                    <SelectContent>
                        <SelectItem value="All">
                            All {filter.label}
                        </SelectItem>

                        {filter.options.map((option) => (
                            <SelectItem key={option} value={option}>
                                {option}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            ))}
        </div>
    );
}
