import Link from "next/link";
import {
    BarChart3,
    Bike,
    Package,
    Plus,
    ShoppingCart,
    Store,
    Truck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const actions = [
    { label: "Add Vendor", icon: Store, color: "text-[#2A6CE7]", href: "/vendors" },
    { label: "Add Rider", icon: Bike, color: "text-cyan-600 dark:text-cyan-400", href: "/riders" },
    { label: "Add Vehicle", icon: Truck, color: "text-indigo-600 dark:text-indigo-400", href: "/vehicles" },
    { label: "Add Product", icon: Package, color: "text-violet-600 dark:text-violet-400", href: "/products" },
    { label: "Create Delivery", icon: Plus, color: "text-green-600 dark:text-green-400", href: "/deliveries" },
    { label: "View Orders", icon: ShoppingCart, color: "text-amber-600 dark:text-amber-400", href: "/orders" },
    { label: "View Reports", icon: BarChart3, color: "text-rose-600 dark:text-rose-400", href: "/reports" },
];

export function QuickActions() {
    return (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-[#111C2E]">
            <CardHeader>
                <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>

            <CardContent>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                    {actions.map((action) => {
                        const Icon = action.icon;

                        return (
                            <Button
                                key={action.label}
                                variant="outline"
                                className="h-auto justify-start gap-3 p-4"
                                render={<Link href={action.href} />}
                            >
                                <Icon className={`h-5 w-5 ${action.color}`} />
                                <span className="text-sm font-semibold">{action.label}</span>
                            </Button>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
