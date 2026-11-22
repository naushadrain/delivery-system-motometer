import Image from "next/image";
import logo from "@/public/logo.png";

export function BrandLogo({ className }: { className?: string }) {
    return (
        <Image
            src={logo}
            alt="MotoMeter Nepal"
            className={`shrink-0 rounded-md bg-white object-contain p-1 ${className ?? ""}`}
        />
    );
}
