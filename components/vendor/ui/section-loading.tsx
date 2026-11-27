import { Skeleton } from "@/components/ui/skeleton";

export function SectionLoading({ label = "Loading content", className }: { label?: string; className?: string }) {
    return (
        <div role="status" className={className}>
            <span className="sr-only">{label}</span>
            <Skeleton className="h-20 rounded-xl" />
        </div>
    );
}
