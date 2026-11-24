import { Store } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function VendorLogo({ compact = false }: { compact?: boolean }) {
    return (
        <Avatar className={compact ? "size-10 rounded-md" : "size-12 rounded-md"}>
            <AvatarImage src="/api/vendor/logo" alt="Store logo" className="rounded-md object-contain" />
            <AvatarFallback className="rounded-md" aria-label="Store">
                <Store className="size-5" aria-hidden="true" />
            </AvatarFallback>
        </Avatar>
    );
}
