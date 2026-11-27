import { LoaderCircle } from "lucide-react";

export default function Loading() {
    return (
        <div role="status" className="pointer-events-none fixed inset-0 z-20 grid place-items-center">
            <div className="grid size-16 place-items-center rounded-full border bg-card shadow-sm">
                <LoaderCircle aria-hidden="true" className="size-8 text-primary motion-safe:animate-spin" />
                <span className="sr-only">Loading vendor page</span>
            </div>
        </div>
    );
}
