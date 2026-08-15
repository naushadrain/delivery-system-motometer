import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    Users,
    MapPin,
    Bike,
    Truck,
    BarChart3,
    Bell,
    User,
    Settings,
    type LucideIcon,
} from "lucide-react";

export interface VendorNavItem {
    title: string;
    href: string;
    icon: LucideIcon;
}

export interface VendorNavGroup {
    label?: string;
    items: VendorNavItem[];
}

// Grouped navigation shared by the desktop sidebar and the mobile drawer.
// Vendor-scoped only — no cross-vendor / platform-admin destinations.
export const vendorNavGroups: VendorNavGroup[] = [
    {
        items: [
            { title: "Dashboard", href: "/vendor/dashboard", icon: LayoutDashboard },
        ],
    },
    {
        label: "Business",
        items: [
            { title: "Orders", href: "/vendor/orders", icon: ShoppingCart },
            { title: "Products", href: "/vendor/products", icon: Package },
            { title: "Customers", href: "/vendor/customers", icon: Users },
        ],
    },
    {
        label: "Delivery",
        items: [
            { title: "Deliveries", href: "/vendor/deliveries", icon: MapPin },
            { title: "Riders", href: "/vendor/riders", icon: Bike },
            { title: "Vehicles", href: "/vendor/vehicles", icon: Truck },
        ],
    },
    {
        label: "Analytics",
        items: [{ title: "Reports", href: "/vendor/reports", icon: BarChart3 }],
    },
    {
        label: "Communication",
        items: [
            { title: "Notifications", href: "/vendor/notifications", icon: Bell },
        ],
    },
    {
        label: "Account",
        items: [
            { title: "Profile", href: "/vendor/profile", icon: User },
            { title: "Settings", href: "/vendor/settings", icon: Settings },
        ],
    },
];
