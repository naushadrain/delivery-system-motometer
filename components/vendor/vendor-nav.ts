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

export const vendorNavItems: VendorNavItem[] = [
    { title: "Dashboard", href: "/vendor/dashboard", icon: LayoutDashboard },
    { title: "Orders", href: "/vendor/orders", icon: ShoppingCart },
    { title: "Products", href: "/vendor/products", icon: Package },
    { title: "Customers", href: "/vendor/customers", icon: Users },
    { title: "Deliveries", href: "/vendor/deliveries", icon: MapPin },
    { title: "Riders", href: "/vendor/riders", icon: Bike },
    { title: "Vehicles", href: "/vendor/vehicles", icon: Truck },
    { title: "Reports", href: "/vendor/reports", icon: BarChart3 },
    { title: "Notifications", href: "/vendor/notifications", icon: Bell },
    { title: "Profile", href: "/vendor/profile", icon: User },
    { title: "Settings", href: "/vendor/settings", icon: Settings },
];
