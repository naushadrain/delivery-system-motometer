// Static mock data for the MOTOMETER Nepal Vendor Portal (Kathmandu Mart).
// Frontend only — every record here is realistic placeholder data, scoped to a
// SINGLE vendor. No backend, no real personal information.

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                    */
/* -------------------------------------------------------------------------- */

// Nepali/Indian lakh grouping, e.g. 842500 -> "Rs. 8,42,500".
export function formatNpr(amount: number): string {
    return `Rs. ${amount.toLocaleString("en-IN")}`;
}

export const kathmanduAreas = [
    "Baneshwor",
    "Thamel",
    "New Road",
    "Koteshwor",
    "Patan",
    "Kalanki",
    "Maharajgunj",
    "Lalitpur",
    "Bhaktapur",
    "Kathmandu",
] as const;

export const productCategories = [
    "Groceries",
    "Electronics",
    "Home",
    "Fashion",
    "Pharmacy",
    "Beverages",
] as const;

/* -------------------------------------------------------------------------- */
/*  Vendor profile                                                             */
/* -------------------------------------------------------------------------- */

export const vendorProfile = {
    businessName: "Kathmandu Mart",
    owner: "Rajesh Shrestha",
    phone: "+977 9841 022345",
    email: "info@kathmandumart.com.np",
    address: "Baneshwor Chowk, Ring Road",
    city: "Kathmandu",
    district: "Kathmandu",
    area: "Baneshwor",
    panVat: "301234567",
    registrationNumber: "KTM-2078-004512",
    storeName: "Kathmandu Mart",
    openingTime: "07:00",
    closingTime: "21:00",
    storeStatus: "Open" as "Open" | "Closed",
};

/* -------------------------------------------------------------------------- */
/*  Dashboard summary numbers                                                  */
/* -------------------------------------------------------------------------- */

export const vendorStats = {
    todayOrders: 48,
    pendingOrders: 12,
    activeDeliveries: 8,
    todaySales: 42850,
    monthSales: 842500,
    weekSales: 285400,
    totalSales: 2184500,
    totalProducts: 86,
    totalCustomers: 1248,
    completedDeliveries: 1156,
    newCustomersThisMonth: 64,
    activeCustomers: 918,
    repeatCustomers: 412,
    avgOrderValue: 1780,
    cancellationRate: 3.2,
};

export const orderStatusCounts = {
    Pending: 12,
    Processing: 8,
    Ready: 6,
    Delivered: 23,
    Cancelled: 2,
};

export const deliveryStatusCounts = {
    Pending: 4,
    Assigned: 5,
    "On the Way": 8,
    Delivered: 1156,
    Cancelled: 6,
};

/* -------------------------------------------------------------------------- */
/*  Products                                                                   */
/* -------------------------------------------------------------------------- */

export interface VendorProduct {
    id: string;
    name: string;
    sku: string;
    category: string;
    description: string;
    price: number;
    discountPrice?: number;
    stock: number;
    status: "Active" | "Low Stock" | "Out of Stock";
    createdDate: string;
    createdAt?: string;
    totalSold: number;
    totalOrders: number;
    revenue: number;
}

export const vendorProducts: VendorProduct[] = [
    { id: "P-001", name: "Basmati Rice 5kg", sku: "GRC-RICE-5", category: "Groceries", description: "Premium long-grain basmati rice, 5kg pack. Sourced and packed for everyday Kathmandu kitchens.", price: 850, discountPrice: 799, stock: 120, status: "Active", createdDate: "2026-05-12", totalSold: 640, totalOrders: 210, revenue: 511360 },
    { id: "P-002", name: "Sunflower Cooking Oil 2L", sku: "GRC-OIL-2", category: "Groceries", description: "Refined sunflower cooking oil, 2 litre bottle. Light and heart-friendly.", price: 620, stock: 84, status: "Active", createdDate: "2026-05-18", totalSold: 512, totalOrders: 305, revenue: 317440 },
    { id: "P-003", name: "Wireless Earbuds Pro", sku: "ELC-EAR-01", category: "Electronics", description: "Bluetooth 5.3 earbuds with noise isolation and 24hr battery case.", price: 3200, discountPrice: 2899, stock: 18, status: "Active", createdDate: "2026-04-02", totalSold: 96, totalOrders: 92, revenue: 278304 },
    { id: "P-004", name: "Red Lentils 1kg", sku: "GRC-DAL-1", category: "Groceries", description: "Split red lentils (masoor dal), 1kg. A daily staple.", price: 210, stock: 240, status: "Active", createdDate: "2026-06-01", totalSold: 880, totalOrders: 470, revenue: 184800 },
    { id: "P-005", name: "LED Desk Lamp", sku: "HOM-LMP-01", category: "Home", description: "Adjustable LED desk lamp with 3 brightness levels and USB charging.", price: 1650, stock: 5, status: "Low Stock", createdDate: "2026-03-22", totalSold: 132, totalOrders: 128, revenue: 217800 },
    { id: "P-006", name: "Bluetooth Speaker Mini", sku: "ELC-SPK-02", category: "Electronics", description: "Compact water-resistant Bluetooth speaker, 10W, 12hr playback.", price: 2800, stock: 34, status: "Active", createdDate: "2026-04-19", totalSold: 74, totalOrders: 70, revenue: 207200 },
    { id: "P-007", name: "Pashmina Shawl", sku: "FSH-SHL-01", category: "Fashion", description: "Handwoven pashmina shawl, natural fibre, made in Nepal.", price: 4500, discountPrice: 3999, stock: 12, status: "Active", createdDate: "2026-02-10", totalSold: 58, totalOrders: 58, revenue: 231942 },
    { id: "P-008", name: "Paracetamol 500mg (10s)", sku: "PHR-PCM-10", category: "Pharmacy", description: "Paracetamol 500mg tablets, strip of 10. For fever and mild pain.", price: 25, stock: 600, status: "Active", createdDate: "2026-06-14", totalSold: 1420, totalOrders: 690, revenue: 35500 },
    { id: "P-009", name: "Green Tea 100 bags", sku: "BEV-TEA-100", category: "Beverages", description: "Ilam green tea, 100 tea bags. Fresh Himalayan harvest.", price: 480, stock: 0, status: "Out of Stock", createdDate: "2026-05-30", totalSold: 305, totalOrders: 220, revenue: 146400 },
    { id: "P-010", name: "Stainless Water Bottle 1L", sku: "HOM-BTL-1", category: "Home", description: "Double-wall insulated stainless steel bottle, 1 litre.", price: 950, stock: 7, status: "Low Stock", createdDate: "2026-04-27", totalSold: 188, totalOrders: 180, revenue: 178600 },
];

/* -------------------------------------------------------------------------- */
/*  Orders                                                                     */
/* -------------------------------------------------------------------------- */

export interface OrderItem {
    product: string;
    price: number;
    quantity: number;
}

export type PaymentStatus = "Paid" | "Unpaid" | "COD";
export type OrderStatus =
    | "Pending"
    | "Processing"
    | "Ready"
    | "Out for Delivery"
    | "Delivered"
    | "Cancelled";
export type DeliveryState =
    | "Not Requested"
    | "Requested"
    | "Assigned"
    | "On the Way"
    | "Delivered";

interface RawOrder {
    id: string;
    customer: string;
    customerPhone: string;
    customerEmail: string;
    customerAddress: string;
    items: OrderItem[];
    deliveryCharge: number;
    discount: number;
    tax: number;
    payment: PaymentStatus;
    delivery: DeliveryState;
    status: OrderStatus;
    date: string;
    pickup: string;
    destination: string;
    rider?: string;
    vehicle?: "Bike" | "Van";
    eta?: string;
}

export interface VendorOrder extends RawOrder {
    itemCount: number;
    quantity: number;
    subtotal: number;
    amount: number;
    /** UI aliases retained for presentation components. */
    total: number;
    paymentStatus: PaymentStatus;
    deliveryStatus: DeliveryState;
    address: string;
    phone: string;
    email: string;
}

const rawOrders: RawOrder[] = [
    { id: "ORD-2048", customer: "Rahul Sharma", customerPhone: "+977 9841 055221", customerEmail: "rahul.sharma@example.com", customerAddress: "Mid Baneshwor, House 24", items: [{ product: "Basmati Rice 5kg", price: 799, quantity: 2 }, { product: "Sunflower Cooking Oil 2L", price: 620, quantity: 1 }, { product: "Red Lentils 1kg", price: 210, quantity: 1 }], deliveryCharge: 100, discount: 78, tax: 0, payment: "Paid", delivery: "Not Requested", status: "Pending", date: "2026-08-13", pickup: "Baneshwor", destination: "Baneshwor" },
    { id: "ORD-2047", customer: "Sita Thapa", customerPhone: "+977 9851 033119", customerEmail: "sita.thapa@example.com", customerAddress: "Kalanki Chowk, Flat 3B", items: [{ product: "Wireless Earbuds Pro", price: 2899, quantity: 1 }], deliveryCharge: 120, discount: 0, tax: 0, payment: "COD", delivery: "Requested", status: "Processing", date: "2026-08-13", pickup: "Baneshwor", destination: "Kalanki" },
    { id: "ORD-2046", customer: "Amit KC", customerPhone: "+977 9802 341190", customerEmail: "amit.kc@example.com", customerAddress: "Maharajgunj, near Chowk", items: [{ product: "Red Lentils 1kg", price: 210, quantity: 5 }, { product: "Green Tea 100 bags", price: 480, quantity: 2 }], deliveryCharge: 90, discount: 60, tax: 0, payment: "Paid", delivery: "Assigned", status: "Ready", date: "2026-08-12", pickup: "Baneshwor", destination: "Maharajgunj", rider: "Amit Sharma", vehicle: "Bike", eta: "30 min" },
    { id: "ORD-2045", customer: "Prakash Rai", customerPhone: "+977 9811 022887", customerEmail: "prakash.rai@example.com", customerAddress: "Suryabinayak, Bhaktapur", items: [{ product: "LED Desk Lamp", price: 1650, quantity: 1 }], deliveryCharge: 150, discount: 0, tax: 0, payment: "Paid", delivery: "On the Way", status: "Out for Delivery", date: "2026-08-12", pickup: "Baneshwor", destination: "Bhaktapur", rider: "Sagar Lama", vehicle: "Van", eta: "40 min" },
    { id: "ORD-2044", customer: "Anita Shrestha", customerPhone: "+977 9861 044532", customerEmail: "anita.shrestha@example.com", customerAddress: "Patan Dhoka, Lalitpur", items: [{ product: "Pashmina Shawl", price: 3999, quantity: 1 }, { product: "Stainless Water Bottle 1L", price: 950, quantity: 1 }], deliveryCharge: 100, discount: 200, tax: 0, payment: "COD", delivery: "Delivered", status: "Delivered", date: "2026-08-11", pickup: "Baneshwor", destination: "Patan", rider: "Suman Thapa", vehicle: "Bike", eta: "—" },
    { id: "ORD-2043", customer: "Bikram Basnet", customerPhone: "+977 9821 066778", customerEmail: "bikram.basnet@example.com", customerAddress: "Thamel Marg, Kathmandu", items: [{ product: "Bluetooth Speaker Mini", price: 2800, quantity: 1 }, { product: "Wireless Earbuds Pro", price: 2899, quantity: 1 }], deliveryCharge: 80, discount: 0, tax: 0, payment: "Paid", delivery: "Delivered", status: "Delivered", date: "2026-08-11", pickup: "Baneshwor", destination: "Thamel", rider: "Ramesh KC", vehicle: "Bike", eta: "—" },
    { id: "ORD-2042", customer: "Sujata Karki", customerPhone: "+977 9831 088445", customerEmail: "sujata.karki@example.com", customerAddress: "New Road Gate", items: [{ product: "Green Tea 100 bags", price: 480, quantity: 1 }], deliveryCharge: 70, discount: 0, tax: 0, payment: "Unpaid", delivery: "Not Requested", status: "Cancelled", date: "2026-08-10", pickup: "Baneshwor", destination: "New Road" },
    { id: "ORD-2041", customer: "Deepak Bhattarai", customerPhone: "+977 9872 011987", customerEmail: "deepak.b@example.com", customerAddress: "Koteshwor, near Bridge", items: [{ product: "Basmati Rice 5kg", price: 799, quantity: 3 }, { product: "Paracetamol 500mg (10s)", price: 25, quantity: 4 }], deliveryCharge: 90, discount: 50, tax: 0, payment: "COD", delivery: "Delivered", status: "Delivered", date: "2026-08-10", pickup: "Baneshwor", destination: "Koteshwor", rider: "Nabin Magar", vehicle: "Bike", eta: "—" },
    { id: "ORD-2040", customer: "Rahul Sharma", customerPhone: "+977 9841 055221", customerEmail: "rahul.sharma@example.com", customerAddress: "Mid Baneshwor, House 24", items: [{ product: "Sunflower Cooking Oil 2L", price: 620, quantity: 2 }], deliveryCharge: 80, discount: 0, tax: 0, payment: "Paid", delivery: "Delivered", status: "Delivered", date: "2026-08-09", pickup: "Baneshwor", destination: "Baneshwor", rider: "Amit Sharma", vehicle: "Bike", eta: "—" },
    { id: "ORD-2039", customer: "Anita Shrestha", customerPhone: "+977 9861 044532", customerEmail: "anita.shrestha@example.com", customerAddress: "Patan Dhoka, Lalitpur", items: [{ product: "Stainless Water Bottle 1L", price: 950, quantity: 2 }, { product: "Green Tea 100 bags", price: 480, quantity: 1 }], deliveryCharge: 100, discount: 0, tax: 0, payment: "Paid", delivery: "Not Requested", status: "Processing", date: "2026-08-13", pickup: "Baneshwor", destination: "Patan" },
];

export const vendorOrders: VendorOrder[] = rawOrders.map((o) => {
    const subtotal = o.items.reduce((sum, it) => sum + it.price * it.quantity, 0);
    const quantity = o.items.reduce((sum, it) => sum + it.quantity, 0);
    const amount = subtotal + o.deliveryCharge + o.tax - o.discount;
    return {
        ...o,
        itemCount: o.items.length,
        quantity,
        subtotal,
        amount,
        total: amount,
        paymentStatus: o.payment,
        deliveryStatus: o.delivery,
        address: o.customerAddress,
        phone: o.customerPhone,
        email: o.customerEmail,
    };
});

/* -------------------------------------------------------------------------- */
/*  Customers                                                                  */
/* -------------------------------------------------------------------------- */

export interface VendorCustomer {
    id: string;
    name: string;
    phone: string;
    email: string;
    location: string;
    address: string;
    totalOrders: number;
    orders?: number;
    completedOrders: number;
    cancelledOrders: number;
    totalSpent: number;
    lastOrder: string;
    status: "Active" | "Inactive";
}

export const vendorCustomers: VendorCustomer[] = [
    { id: "C-001", name: "Rahul Sharma", phone: "+977 9841 055221", email: "rahul.sharma@example.com", location: "Baneshwor", address: "Mid Baneshwor, House 24", totalOrders: 24, completedOrders: 22, cancelledOrders: 2, totalSpent: 42300, lastOrder: "2026-08-13", status: "Active" },
    { id: "C-002", name: "Sita Thapa", phone: "+977 9851 033119", email: "sita.thapa@example.com", location: "Kalanki", address: "Kalanki Chowk, Flat 3B", totalOrders: 18, completedOrders: 17, cancelledOrders: 1, totalSpent: 31850, lastOrder: "2026-08-13", status: "Active" },
    { id: "C-003", name: "Amit KC", phone: "+977 9802 341190", email: "amit.kc@example.com", location: "Maharajgunj", address: "Maharajgunj, near Chowk", totalOrders: 9, completedOrders: 9, cancelledOrders: 0, totalSpent: 12600, lastOrder: "2026-08-12", status: "Active" },
    { id: "C-004", name: "Prakash Rai", phone: "+977 9811 022887", email: "prakash.rai@example.com", location: "Bhaktapur", address: "Suryabinayak, Bhaktapur", totalOrders: 3, completedOrders: 2, cancelledOrders: 1, totalSpent: 4950, lastOrder: "2026-08-12", status: "Inactive" },
    { id: "C-005", name: "Anita Shrestha", phone: "+977 9861 044532", email: "anita.shrestha@example.com", location: "Patan", address: "Patan Dhoka, Lalitpur", totalOrders: 31, completedOrders: 30, cancelledOrders: 1, totalSpent: 58400, lastOrder: "2026-08-13", status: "Active" },
    { id: "C-006", name: "Bikram Basnet", phone: "+977 9821 066778", email: "bikram.basnet@example.com", location: "Thamel", address: "Thamel Marg, Kathmandu", totalOrders: 12, completedOrders: 12, cancelledOrders: 0, totalSpent: 21150, lastOrder: "2026-08-11", status: "Active" },
    { id: "C-007", name: "Sujata Karki", phone: "+977 9831 088445", email: "sujata.karki@example.com", location: "New Road", address: "New Road Gate", totalOrders: 2, completedOrders: 1, cancelledOrders: 1, totalSpent: 1900, lastOrder: "2026-08-10", status: "Inactive" },
    { id: "C-008", name: "Deepak Bhattarai", phone: "+977 9872 011987", email: "deepak.b@example.com", location: "Koteshwor", address: "Koteshwor, near Bridge", totalOrders: 15, completedOrders: 14, cancelledOrders: 1, totalSpent: 26700, lastOrder: "2026-08-10", status: "Active" },
];

/* -------------------------------------------------------------------------- */
/*  Deliveries                                                                 */
/* -------------------------------------------------------------------------- */

export type DeliveryStatus =
    | "Pending"
    | "Assigned"
    | "On the Way"
    | "Delivered"
    | "Cancelled";

export interface VendorDelivery {
    id: string;
    orderId: string;
    customer: string;
    customerPhone: string;
    pickup: string;
    destination: string;
    rider: string;
    riderPhone: string;
    vehicle: "Bike" | "Van";
    vehicleNumber: string;
    status: DeliveryStatus;
    eta: string;
    date: string;
}

export const vendorDeliveries: VendorDelivery[] = [
    { id: "DEL-10284", orderId: "ORD-2046", customer: "Amit KC", customerPhone: "+977 9802 341190", pickup: "Baneshwor", destination: "Maharajgunj", rider: "Amit Sharma", riderPhone: "+977 9845 011223", vehicle: "Bike", vehicleNumber: "BA 12 PA 3456", status: "On the Way", eta: "25 min", date: "2026-08-13" },
    { id: "DEL-10283", orderId: "ORD-2045", customer: "Prakash Rai", customerPhone: "+977 9811 022887", pickup: "Baneshwor", destination: "Bhaktapur", rider: "Sagar Lama", riderPhone: "+977 9821 033667", vehicle: "Van", vehicleNumber: "BA 4 KHA 7789", status: "On the Way", eta: "40 min", date: "2026-08-13" },
    { id: "DEL-10282", orderId: "ORD-2047", customer: "Sita Thapa", customerPhone: "+977 9851 033119", pickup: "Baneshwor", destination: "Kalanki", rider: "Ramesh KC", riderPhone: "+977 9851 044556", vehicle: "Bike", vehicleNumber: "BA 8 CHA 1123", status: "Assigned", eta: "35 min", date: "2026-08-13" },
    { id: "DEL-10281", orderId: "ORD-2044", customer: "Anita Shrestha", customerPhone: "+977 9861 044532", pickup: "Baneshwor", destination: "Patan", rider: "Suman Thapa", riderPhone: "+977 9802 778899", vehicle: "Bike", vehicleNumber: "BA 6 PA 4432", status: "Delivered", eta: "—", date: "2026-08-11" },
    { id: "DEL-10280", orderId: "ORD-2043", customer: "Bikram Basnet", customerPhone: "+977 9821 066778", pickup: "Baneshwor", destination: "Thamel", rider: "Ramesh KC", riderPhone: "+977 9851 044556", vehicle: "Bike", vehicleNumber: "BA 8 CHA 1123", status: "Delivered", eta: "—", date: "2026-08-11" },
    { id: "DEL-10279", orderId: "ORD-2041", customer: "Deepak Bhattarai", customerPhone: "+977 9872 011987", pickup: "Baneshwor", destination: "Koteshwor", rider: "Nabin Magar", riderPhone: "+977 9831 099221", vehicle: "Bike", vehicleNumber: "BA 9 PA 2244", status: "Delivered", eta: "—", date: "2026-08-10" },
    { id: "DEL-10278", orderId: "ORD-2042", customer: "Sujata Karki", customerPhone: "+977 9831 088445", pickup: "Baneshwor", destination: "New Road", rider: "Bikash Rai", riderPhone: "+977 9811 221144", vehicle: "Bike", vehicleNumber: "BA 3 CHA 5567", status: "Cancelled", eta: "—", date: "2026-08-10" },
    { id: "DEL-10277", orderId: "ORD-2040", customer: "Rahul Sharma", customerPhone: "+977 9841 055221", pickup: "Baneshwor", destination: "Baneshwor", rider: "Amit Sharma", riderPhone: "+977 9845 011223", vehicle: "Bike", vehicleNumber: "BA 12 PA 3456", status: "Pending", eta: "20 min", date: "2026-08-13" },
];

/* -------------------------------------------------------------------------- */
/*  Riders available to the vendor                                             */
/* -------------------------------------------------------------------------- */

export interface VendorRider {
    id: string;
    name: string;
    initials: string;
    phone: string;
    vehicle: "Bike" | "Van";
    vehicleNumber: string;
    area: string;
    currentArea?: string;
    status: "Available" | "On Delivery" | "Offline";
    deliveries: number;
    rating: number;
}

export const vendorRiders: VendorRider[] = [
    { id: "R-001", name: "Amit Sharma", initials: "AS", phone: "+977 9845 011223", vehicle: "Bike", vehicleNumber: "BA 12 PA 3456", area: "Baneshwor", status: "On Delivery", deliveries: 428, rating: 4.9 },
    { id: "R-002", name: "Ramesh KC", initials: "RK", phone: "+977 9851 044556", vehicle: "Bike", vehicleNumber: "BA 8 CHA 1123", area: "Koteshwor", status: "Available", deliveries: 356, rating: 4.7 },
    { id: "R-003", name: "Suman Thapa", initials: "ST", phone: "+977 9802 778899", vehicle: "Bike", vehicleNumber: "BA 6 PA 4432", area: "Patan", status: "Available", deliveries: 512, rating: 4.8 },
    { id: "R-004", name: "Bikash Rai", initials: "BR", phone: "+977 9811 221144", vehicle: "Bike", vehicleNumber: "BA 3 CHA 5567", area: "New Road", status: "Offline", deliveries: 190, rating: 4.5 },
    { id: "R-005", name: "Sagar Lama", initials: "SL", phone: "+977 9821 033667", vehicle: "Van", vehicleNumber: "BA 4 KHA 7789", area: "Bhaktapur", status: "On Delivery", deliveries: 275, rating: 4.6 },
    { id: "R-006", name: "Nabin Magar", initials: "NM", phone: "+977 9831 099221", vehicle: "Bike", vehicleNumber: "BA 9 PA 2244", area: "Kalanki", status: "Available", deliveries: 331, rating: 4.7 },
    { id: "R-007", name: "Prakash Gurung", initials: "PG", phone: "+977 9872 066443", vehicle: "Van", vehicleNumber: "BA 11 KHA 8890", area: "Maharajgunj", status: "Offline", deliveries: 148, rating: 4.4 },
];

/* -------------------------------------------------------------------------- */
/*  Vehicles available to the vendor                                           */
/* -------------------------------------------------------------------------- */

export interface VendorVehicle {
    id: string;
    number: string;
    type: "Bike" | "Van";
    rider: string | null;
    capacity: string;
    status: "Available" | "Assigned" | "On Delivery" | "Maintenance";
    lastService: string;
}

export const vendorVehicles: VendorVehicle[] = [
    { id: "VH-001", number: "BA 12 PA 3456", type: "Bike", rider: "Amit Sharma", capacity: "Up to 15 kg", status: "On Delivery", lastService: "2026-07-02" },
    { id: "VH-002", number: "BA 8 CHA 1123", type: "Bike", rider: "Ramesh KC", capacity: "Up to 15 kg", status: "Assigned", lastService: "2026-06-18" },
    { id: "VH-003", number: "BA 4 KHA 7789", type: "Van", rider: "Sagar Lama", capacity: "Up to 500 kg", status: "On Delivery", lastService: "2026-07-10" },
    { id: "VH-004", number: "BA 6 PA 4432", type: "Bike", rider: "Suman Thapa", capacity: "Up to 15 kg", status: "Available", lastService: "2026-07-20" },
    { id: "VH-005", number: "BA 3 CHA 5567", type: "Bike", rider: null, capacity: "Up to 15 kg", status: "Maintenance", lastService: "2026-05-30" },
    { id: "VH-006", number: "BA 11 KHA 8890", type: "Van", rider: null, capacity: "Up to 500 kg", status: "Available", lastService: "2026-07-05" },
];

/* -------------------------------------------------------------------------- */
/*  Notifications                                                              */
/* -------------------------------------------------------------------------- */

export type NotificationCategory = "Orders" | "Deliveries" | "Payments" | "System";

export interface VendorNotification {
    id: string;
    title: string;
    description: string;
    time: string;
    read: boolean;
    category: NotificationCategory;
}

export const vendorNotifications: VendorNotification[] = [
    { id: "N-001", title: "New order received", description: "Rahul Sharma placed order ORD-2048 for Rs. 2,451.", time: "5 min ago", read: false, category: "Orders" },
    { id: "N-002", title: "Order ready for delivery", description: "Order ORD-2046 is packed and ready to hand over.", time: "22 min ago", read: false, category: "Orders" },
    { id: "N-003", title: "Rider accepted delivery", description: "Amit Sharma accepted delivery DEL-10284 to Maharajgunj.", time: "48 min ago", read: false, category: "Deliveries" },
    { id: "N-004", title: "Delivery completed", description: "Delivery DEL-10281 to Patan was completed successfully.", time: "2 hrs ago", read: true, category: "Deliveries" },
    { id: "N-005", title: "Payment received", description: "COD payment of Rs. 2,880 collected for ORD-2043.", time: "3 hrs ago", read: true, category: "Payments" },
    { id: "N-006", title: "Low stock alert", description: "LED Desk Lamp has only 5 units left in stock.", time: "5 hrs ago", read: false, category: "System" },
    { id: "N-007", title: "New customer registered", description: "Bikram Basnet created a customer account.", time: "Yesterday", read: true, category: "System" },
    { id: "N-008", title: "Payout processed", description: "Weekly payout of Rs. 2,71,540 sent to your bank account.", time: "Yesterday", read: true, category: "Payments" },
];

/* -------------------------------------------------------------------------- */
/*  Charts + reports                                                           */
/* -------------------------------------------------------------------------- */

export interface ChartPoint {
    label: string;
    value: number;
}

export const salesByDay: ChartPoint[] = [
    { label: "Mon", value: 31200 },
    { label: "Tue", value: 38400 },
    { label: "Wed", value: 29800 },
    { label: "Thu", value: 44100 },
    { label: "Fri", value: 51600 },
    { label: "Sat", value: 47450 },
    { label: "Sun", value: 42850 },
];

export const salesByWeek: ChartPoint[] = [
    { label: "Wk 1", value: 198400 },
    { label: "Wk 2", value: 226500 },
    { label: "Wk 3", value: 211200 },
    { label: "Wk 4", value: 285400 },
];

export const salesByMonth: ChartPoint[] = [
    { label: "Mar", value: 685000 },
    { label: "Apr", value: 742000 },
    { label: "May", value: 693500 },
    { label: "Jun", value: 815800 },
    { label: "Jul", value: 784500 },
    { label: "Aug", value: 842500 },
];

export const ordersByDay: ChartPoint[] = [
    { label: "Mon", value: 34 },
    { label: "Tue", value: 41 },
    { label: "Wed", value: 29 },
    { label: "Thu", value: 46 },
    { label: "Fri", value: 52 },
    { label: "Sat", value: 49 },
    { label: "Sun", value: 48 },
];

export interface TopProduct {
    name: string;
    unitsSold: number;
    revenue: number;
    orders: number;
}

export const topProducts: TopProduct[] = [
    { name: "Basmati Rice 5kg", unitsSold: 640, revenue: 511360, orders: 210 },
    { name: "Sunflower Cooking Oil 2L", unitsSold: 512, revenue: 317440, orders: 305 },
    { name: "Wireless Earbuds Pro", unitsSold: 96, revenue: 278304, orders: 92 },
    { name: "Pashmina Shawl", unitsSold: 58, revenue: 231942, orders: 58 },
    { name: "LED Desk Lamp", unitsSold: 132, revenue: 217800, orders: 128 },
    { name: "Bluetooth Speaker Mini", unitsSold: 74, revenue: 207200, orders: 70 },
];

/* -------------------------------------------------------------------------- */
/*  Lookups for dynamic routes (fallback to first record so pages always render) */
/* -------------------------------------------------------------------------- */

export function getOrderById(id: string): VendorOrder {
    return vendorOrders.find((o) => o.id === id) ?? vendorOrders[0];
}

export function getProductById(id: string): VendorProduct {
    return vendorProducts.find((p) => p.id === id) ?? vendorProducts[0];
}

export function getCustomerById(id: string): VendorCustomer {
    return vendorCustomers.find((c) => c.id === id) ?? vendorCustomers[0];
}

export function getDeliveryById(id: string): VendorDelivery {
    return vendorDeliveries.find((d) => d.id === id) ?? vendorDeliveries[0];
}

export function getOrdersByCustomer(name: string): VendorOrder[] {
    return vendorOrders.filter((o) => o.customer === name);
}
