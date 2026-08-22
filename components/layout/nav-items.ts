import {
    LayoutDashboard,
    Store,
    Bike,
    Truck,
    Package,
    ShoppingCart,
    MapPin,
    Users,
    Bell,
    BarChart3,
    Settings,
    type LucideIcon,
} from "lucide-react";

export interface NavItem {
    title: string;
    href: string;
    icon: LucideIcon;
}

export const menuItems: NavItem[] = [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { title: "Vendors", href: "/vendors", icon: Store },
    { title: "Riders", href: "/riders", icon: Bike },
    { title: "Vehicles", href: "/vehicles", icon: Truck },
    { title: "Products", href: "/products", icon: Package },
    { title: "Orders", href: "/orders", icon: ShoppingCart },
    { title: "Deliveries", href: "/deliveries", icon: MapPin },
    { title: "Customers", href: "/customers", icon: Users },
];

export const managementItems: NavItem[] = [
    { title: "Notifications", href: "/notifications", icon: Bell },
    { title: "Reports", href: "/reports", icon: BarChart3 },
    { title: "Settings", href: "/settings", icon: Settings },
];
