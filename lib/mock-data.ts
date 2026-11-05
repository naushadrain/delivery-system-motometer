// Static mock data for the BAK Capitals Nepal Super Admin UI.
// No backend — every list here is realistic placeholder data only.

export const kathmanduAreas = [
    "Kathmandu",
    "Lalitpur",
    "Bhaktapur",
    "Baneshwor",
    "Thamel",
    "New Road",
    "Koteshwor",
    "Kalanki",
    "Maharajgunj",
    "Patan",
] as const;

export interface Vendor {
    id: string;
    name: string;
    owner: string;
    phone: string;
    location: string;
    ordersToday: number;
    status: "Active" | "Pending" | "Suspended";
}

export const vendors: Vendor[] = [
    { id: "V-001", name: "Kathmandu Mart", owner: "Rajesh Shrestha", phone: "+977 98410 22345", location: "Baneshwor", ordersToday: 24, status: "Active" },
    { id: "V-002", name: "City Electronics", owner: "Binod Maharjan", phone: "+977 98510 66781", location: "Koteshwor", ordersToday: 18, status: "Active" },
    { id: "V-003", name: "Fresh Basket", owner: "Sunita Gurung", phone: "+977 98023 41190", location: "Lalitpur", ordersToday: 31, status: "Active" },
    { id: "V-004", name: "Himalayan Store", owner: "Kiran Tamang", phone: "+977 98450 77223", location: "Bhaktapur", ordersToday: 9, status: "Pending" },
    { id: "V-005", name: "Nepal Gadgets", owner: "Anish Basnet", phone: "+977 98110 33456", location: "New Road", ordersToday: 15, status: "Active" },
    { id: "V-006", name: "Thamel Traders", owner: "Sabina Rai", phone: "+977 98610 88972", location: "Thamel", ordersToday: 12, status: "Active" },
    { id: "V-007", name: "Patan Handicrafts", owner: "Dipesh Shakya", phone: "+977 98210 55643", location: "Patan", ordersToday: 6, status: "Suspended" },
    { id: "V-008", name: "Kalanki General Store", owner: "Manisha KC", phone: "+977 98310 12987", location: "Kalanki", ordersToday: 14, status: "Active" },
    { id: "V-009", name: "Maharajgunj Pharmacy", owner: "Suraj Khadka", phone: "+977 98720 44219", location: "Maharajgunj", ordersToday: 21, status: "Pending" },
    { id: "V-010", name: "Balaju Bakery", owner: "Nisha Adhikari", phone: "+977 98910 99034", location: "Kathmandu", ordersToday: 8, status: "Active" },
];

export interface Rider {
    id: string;
    name: string;
    initials: string;
    phone: string;
    vehicle: "Bike" | "Van";
    location: string;
    status: "Available" | "On Delivery" | "Offline";
    lastActive: string;
}

export const riders: Rider[] = [
    { id: "R-001", name: "Amit Sharma", initials: "AS", phone: "+977 98450 11223", vehicle: "Bike", location: "Baneshwor", status: "On Delivery", lastActive: "Just now" },
    { id: "R-002", name: "Ramesh KC", initials: "RK", phone: "+977 98510 44556", vehicle: "Bike", location: "Koteshwor", status: "Available", lastActive: "2 min ago" },
    { id: "R-003", name: "Suman Thapa", initials: "ST", phone: "+977 98023 77889", vehicle: "Van", location: "Lalitpur", status: "On Delivery", lastActive: "5 min ago" },
    { id: "R-004", name: "Bikash Rai", initials: "BR", phone: "+977 98110 22114", vehicle: "Bike", location: "Balaju", status: "Available", lastActive: "1 min ago" },
    { id: "R-005", name: "Prakash KC", initials: "PK", phone: "+977 98610 55887", vehicle: "Bike", location: "New Road", status: "Offline", lastActive: "2 hrs ago" },
    { id: "R-006", name: "Sagar Lama", initials: "SL", phone: "+977 98210 33667", vehicle: "Van", location: "Bhaktapur", status: "On Delivery", lastActive: "Just now" },
    { id: "R-007", name: "Nabin Magar", initials: "NM", phone: "+977 98310 99221", vehicle: "Bike", location: "Kalanki", status: "Available", lastActive: "4 min ago" },
    { id: "R-008", name: "Dipendra Bista", initials: "DB", phone: "+977 98720 66443", vehicle: "Bike", location: "Maharajgunj", status: "Offline", lastActive: "1 hr ago" },
];

export interface Vehicle {
    id: string;
    number: string;
    type: "Bike" | "Van";
    assignedRider: string | null;
    status: "Available" | "Assigned" | "On Delivery" | "Maintenance" | "Inactive";
    lastService: string;
}

export const vehicles: Vehicle[] = [
    { id: "VH-001", number: "BA 12 PA 3456", type: "Bike", assignedRider: "Amit Sharma", status: "On Delivery", lastService: "2026-07-02" },
    { id: "VH-002", number: "BA 8 CHA 1123", type: "Bike", assignedRider: "Ramesh KC", status: "Assigned", lastService: "2026-06-18" },
    { id: "VH-003", number: "BA 4 KHA 7789", type: "Van", assignedRider: "Suman Thapa", status: "On Delivery", lastService: "2026-07-10" },
    { id: "VH-004", number: "BA 9 PA 2244", type: "Bike", assignedRider: null, status: "Available", lastService: "2026-07-20" },
    { id: "VH-005", number: "BA 3 CHA 5567", type: "Bike", assignedRider: null, status: "Maintenance", lastService: "2026-05-30" },
    { id: "VH-006", number: "BA 11 KHA 8890", type: "Van", assignedRider: "Sagar Lama", status: "On Delivery", lastService: "2026-07-05" },
    { id: "VH-007", number: "BA 6 PA 4432", type: "Bike", assignedRider: "Nabin Magar", status: "Assigned", lastService: "2026-06-27" },
    { id: "VH-008", number: "BA 2 CHA 9981", type: "Bike", assignedRider: null, status: "Inactive", lastService: "2026-03-14" },
];

export interface Product {
    id: string;
    name: string;
    vendor: string;
    category: string;
    price: string;
    stock: number;
    status: "Active" | "Low Stock" | "Out of Stock";
}

export const products: Product[] = [
    { id: "P-001", name: "Basmati Rice 5kg", vendor: "Kathmandu Mart", category: "Groceries", price: "Rs. 850", stock: 120, status: "Active" },
    { id: "P-002", name: "Wireless Earbuds", vendor: "City Electronics", category: "Electronics", price: "Rs. 3,200", stock: 18, status: "Active" },
    { id: "P-003", name: "Fresh Vegetables Pack", vendor: "Fresh Basket", category: "Groceries", price: "Rs. 450", stock: 6, status: "Low Stock" },
    { id: "P-004", name: "LED Desk Lamp", vendor: "Himalayan Store", category: "Home", price: "Rs. 1,650", stock: 0, status: "Out of Stock" },
    { id: "P-005", name: "Bluetooth Speaker", vendor: "Nepal Gadgets", category: "Electronics", price: "Rs. 2,800", stock: 34, status: "Active" },
    { id: "P-006", name: "Pashmina Shawl", vendor: "Thamel Traders", category: "Fashion", price: "Rs. 4,500", stock: 12, status: "Active" },
    { id: "P-007", name: "Handwoven Basket", vendor: "Patan Handicrafts", category: "Home", price: "Rs. 950", stock: 4, status: "Low Stock" },
    { id: "P-008", name: "Paracetamol 500mg", vendor: "Maharajgunj Pharmacy", category: "Pharmacy", price: "Rs. 120", stock: 200, status: "Active" },
];

export interface Order {
    id: string;
    vendor: string;
    customer: string;
    items: string;
    amount: string;
    payment: "Paid" | "Unpaid" | "COD";
    status: "Pending" | "Processing" | "Ready" | "Out for Delivery" | "Delivered" | "Cancelled";
    date: string;
}

export const orders: Order[] = [
    { id: "ORD-2048", vendor: "Kathmandu Mart", customer: "Rahul Sharma", items: "3 items", amount: "Rs. 2,450", payment: "Paid", status: "Pending", date: "2026-08-11" },
    { id: "ORD-2047", vendor: "City Electronics", customer: "Sita Thapa", items: "2 items", amount: "Rs. 1,850", payment: "COD", status: "Processing", date: "2026-08-11" },
    { id: "ORD-2046", vendor: "Fresh Basket", customer: "Amit KC", items: "5 items", amount: "Rs. 4,200", payment: "Paid", status: "Ready", date: "2026-08-11" },
    { id: "ORD-2045", vendor: "Himalayan Store", customer: "Prakash Rai", items: "1 item", amount: "Rs. 950", payment: "Paid", status: "Delivered", date: "2026-08-10" },
    { id: "ORD-2044", vendor: "Nepal Gadgets", customer: "Anita Shrestha", items: "4 items", amount: "Rs. 3,650", payment: "COD", status: "Delivered", date: "2026-08-10" },
    { id: "ORD-2043", vendor: "Thamel Traders", customer: "Bikram Basnet", items: "2 items", amount: "Rs. 5,100", payment: "Paid", status: "Out for Delivery", date: "2026-08-10" },
    { id: "ORD-2042", vendor: "Patan Handicrafts", customer: "Sujata Karki", items: "1 item", amount: "Rs. 950", payment: "Unpaid", status: "Cancelled", date: "2026-08-09" },
    { id: "ORD-2041", vendor: "Kalanki General Store", customer: "Deepak Bhattarai", items: "6 items", amount: "Rs. 2,980", payment: "COD", status: "Delivered", date: "2026-08-09" },
];

export interface Delivery {
    id: string;
    vendor: string;
    customer: string;
    pickup: string;
    destination: string;
    rider: string;
    vehicle: "Bike" | "Van";
    status: "Pending" | "Assigned" | "On the Way" | "Delivered";
    eta: string;
}

export const deliveries: Delivery[] = [
    { id: "DEL-10284", vendor: "Kathmandu Mart", customer: "Rahul Sharma", pickup: "Baneshwor", destination: "Thamel", rider: "Amit Sharma", vehicle: "Bike", status: "On the Way", eta: "25 min" },
    { id: "DEL-10283", vendor: "City Electronics", customer: "Sita Thapa", pickup: "Koteshwor", destination: "Kalanki", rider: "Ramesh KC", vehicle: "Bike", status: "Delivered", eta: "—" },
    { id: "DEL-10282", vendor: "Fresh Basket", customer: "Amit KC", pickup: "Lalitpur", destination: "Maharajgunj", rider: "Suman Thapa", vehicle: "Van", status: "Pending", eta: "40 min" },
    { id: "DEL-10281", vendor: "Himalayan Store", customer: "Bikash Rai", pickup: "Balaju", destination: "Bhaktapur", rider: "Bikash Rai", vehicle: "Bike", status: "Assigned", eta: "35 min" },
    { id: "DEL-10280", vendor: "Nepal Gadgets", customer: "Prakash KC", pickup: "New Road", destination: "Patan", rider: "Prakash KC", vehicle: "Bike", status: "Delivered", eta: "—" },
    { id: "DEL-10279", vendor: "Thamel Traders", customer: "Anita Shrestha", pickup: "Thamel", destination: "Kathmandu", rider: "Sagar Lama", vehicle: "Van", status: "On the Way", eta: "18 min" },
    { id: "DEL-10278", vendor: "Kalanki General Store", customer: "Deepak Bhattarai", pickup: "Kalanki", destination: "Koteshwor", rider: "Nabin Magar", vehicle: "Bike", status: "Assigned", eta: "22 min" },
];

export interface Customer {
    id: string;
    name: string;
    phone: string;
    location: string;
    totalOrders: number;
    totalSpent: string;
    status: "Active" | "Inactive";
}

export const customers: Customer[] = [
    { id: "C-001", name: "Rahul Sharma", phone: "+977 98410 55221", location: "Baneshwor", totalOrders: 24, totalSpent: "Rs. 42,300", status: "Active" },
    { id: "C-002", name: "Sita Thapa", phone: "+977 98510 33119", location: "Kalanki", totalOrders: 18, totalSpent: "Rs. 31,850", status: "Active" },
    { id: "C-003", name: "Amit KC", phone: "+977 98023 77664", location: "Maharajgunj", totalOrders: 9, totalSpent: "Rs. 12,600", status: "Active" },
    { id: "C-004", name: "Prakash Rai", phone: "+977 98110 22887", location: "Bhaktapur", totalOrders: 3, totalSpent: "Rs. 4,950", status: "Inactive" },
    { id: "C-005", name: "Anita Shrestha", phone: "+977 98610 44532", location: "Patan", totalOrders: 31, totalSpent: "Rs. 58,400", status: "Active" },
    { id: "C-006", name: "Bikram Basnet", phone: "+977 98210 66778", location: "Thamel", totalOrders: 12, totalSpent: "Rs. 21,150", status: "Active" },
    { id: "C-007", name: "Sujata Karki", phone: "+977 98310 88445", location: "New Road", totalOrders: 2, totalSpent: "Rs. 1,900", status: "Inactive" },
    { id: "C-008", name: "Deepak Bhattarai", phone: "+977 98720 11987", location: "Koteshwor", totalOrders: 15, totalSpent: "Rs. 26,700", status: "Active" },
];

export interface Notification {
    id: string;
    title: string;
    time: string;
    read: boolean;
    category: "vendor" | "rider" | "vehicle" | "order" | "system";
}

export const notifications: Notification[] = [
    { id: "N-001", title: "New vendor registration received from Balaju Bakery", time: "5 min ago", read: false, category: "vendor" },
    { id: "N-002", title: "Vendor Kathmandu Mart submitted a delivery request", time: "22 min ago", read: false, category: "vendor" },
    { id: "N-003", title: "Rider Amit Sharma completed delivery DEL-10284", time: "1 hr ago", read: false, category: "rider" },
    { id: "N-004", title: "Vehicle BA 3 CHA 5567 requires maintenance", time: "2 hrs ago", read: true, category: "vehicle" },
    { id: "N-005", title: "New order received from City Electronics", time: "3 hrs ago", read: true, category: "order" },
    { id: "N-006", title: "Rider Sagar Lama went offline", time: "5 hrs ago", read: true, category: "rider" },
    { id: "N-007", title: "Vendor Patan Handicrafts account suspended", time: "Yesterday", read: true, category: "system" },
    { id: "N-008", title: "Weekly revenue report is ready", time: "Yesterday", read: true, category: "system" },
];

export interface ActivityItem {
    id: string;
    description: string;
    user: string;
    time: string;
    icon: "approve" | "delivery" | "order" | "vehicle" | "rider";
}

export const recentActivity: ActivityItem[] = [
    { id: "A-001", description: "Approved Kathmandu Mart vendor application", user: "Admin", time: "10 min ago", icon: "approve" },
    { id: "A-002", description: "Accepted delivery DEL-10284", user: "Amit Sharma", time: "18 min ago", icon: "delivery" },
    { id: "A-003", description: "Created order ORD-2048", user: "City Electronics", time: "34 min ago", icon: "order" },
    { id: "A-004", description: "Vehicle BA 12 PA 3456 assigned to Ramesh KC", user: "Admin", time: "1 hr ago", icon: "vehicle" },
    { id: "A-005", description: "Submitted a new rider registration", user: "Nabin Magar", time: "2 hrs ago", icon: "rider" },
];

export const areaStats = [
    { area: "Kathmandu", activeDeliveries: 18, vendors: 22, riders: 14 },
    { area: "Lalitpur", activeDeliveries: 12, vendors: 16, riders: 9 },
    { area: "Bhaktapur", activeDeliveries: 6, vendors: 9, riders: 5 },
    { area: "Baneshwor", activeDeliveries: 14, vendors: 13, riders: 8 },
    { area: "Thamel", activeDeliveries: 9, vendors: 11, riders: 6 },
    { area: "New Road", activeDeliveries: 7, vendors: 8, riders: 4 },
    { area: "Koteshwor", activeDeliveries: 11, vendors: 10, riders: 7 },
    { area: "Kalanki", activeDeliveries: 8, vendors: 7, riders: 5 },
    { area: "Maharajgunj", activeDeliveries: 5, vendors: 6, riders: 3 },
    { area: "Patan", activeDeliveries: 4, vendors: 5, riders: 3 },
];

export const revenueByDay = [
    { label: "Mon", value: 62000 },
    { label: "Tue", value: 74500 },
    { label: "Wed", value: 58200 },
    { label: "Thu", value: 81300 },
    { label: "Fri", value: 96800 },
    { label: "Sat", value: 112400 },
    { label: "Sun", value: 84250 },
];

export const revenueByWeek = [
    { label: "Wk 1", value: 412000 },
    { label: "Wk 2", value: 468500 },
    { label: "Wk 3", value: 395200 },
    { label: "Wk 4", value: 542800 },
];

export const revenueByMonth = [
    { label: "Mar", value: 1685000 },
    { label: "Apr", value: 1742000 },
    { label: "May", value: 1893500 },
    { label: "Jun", value: 2015800 },
    { label: "Jul", value: 2184500 },
    { label: "Aug", value: 1428600 },
];

export const revenueSummary = {
    today: "Rs. 84,250",
    week: "Rs. 5,42,800",
    month: "Rs. 21,84,500",
    total: "Rs. 1,82,45,600",
};

export const deliveryPerformance = [
    { label: "Delivery Success Rate", value: 94.8, suffix: "%", color: "bg-green-500" },
    { label: "Average Delivery Time", value: 42, display: "42 min", color: "bg-[#2A6CE7]" },
    { label: "Cancelled Deliveries", value: 2.4, suffix: "%", color: "bg-amber-500" },
    { label: "Failed Deliveries", value: 1.8, suffix: "%", color: "bg-red-500" },
    { label: "Customer Satisfaction", value: 94, display: "4.7 / 5", color: "bg-cyan-500" },
];

// ---------------------------------------------------------------------------
// Lookups
//
// Finders used by the detail ([id]) pages. Each returns `undefined` when
// nothing matches so the page can call `notFound()`.
// ---------------------------------------------------------------------------

export const getVendorById = (id: string) => vendors.find((v) => v.id === id);
export const getRiderById = (id: string) => riders.find((r) => r.id === id);
export const getVehicleById = (id: string) => vehicles.find((v) => v.id === id);
export const getProductById = (id: string) => products.find((p) => p.id === id);
export const getOrderById = (id: string) => orders.find((o) => o.id === id);
export const getDeliveryById = (id: string) =>
    deliveries.find((d) => d.id === id);
export const getCustomerById = (id: string) =>
    customers.find((c) => c.id === id);

/** By display name — the mock rows reference each other by name, not id. */
export const getVendorByName = (name: string) =>
    vendors.find((v) => v.name === name);
export const getRiderByName = (name: string) =>
    riders.find((r) => r.name === name);
export const getCustomerByName = (name: string) =>
    customers.find((c) => c.name === name);
export const getVehicleByRider = (rider: string) =>
    vehicles.find((v) => v.assignedRider === rider);

export const getProductsByVendor = (vendor: string) =>
    products.filter((p) => p.vendor === vendor);
export const getOrdersByVendor = (vendor: string) =>
    orders.filter((o) => o.vendor === vendor);
export const getOrdersByCustomer = (customer: string) =>
    orders.filter((o) => o.customer === customer);
export const getDeliveriesByVendor = (vendor: string) =>
    deliveries.filter((d) => d.vendor === vendor);
export const getDeliveriesByRider = (rider: string) =>
    deliveries.filter((d) => d.rider === rider);
export const getDeliveriesByCustomer = (customer: string) =>
    deliveries.filter((d) => d.customer === customer);
export const getDeliveryByOrder = (order: Order) =>
    deliveries.find(
        (d) => d.vendor === order.vendor && d.customer === order.customer
    );

/** "Rajesh Shrestha" -> "RS", for the avatar chips. */
export const initialsOf = (name: string) =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");

/**
 * Detail-page hrefs resolved from a display name, since the mock rows
 * cross-reference each other by name. `undefined` when there's no such record.
 */
export const vendorHref = (name: string) => {
    const vendor = getVendorByName(name);
    return vendor ? `/vendors/${vendor.id}` : undefined;
};

export const riderHref = (name: string) => {
    const rider = getRiderByName(name);
    return rider ? `/riders/${rider.id}` : undefined;
};

export const customerHref = (name: string) => {
    const customer = getCustomerByName(name);
    return customer ? `/customers/${customer.id}` : undefined;
};

export const vehicleHref = (number: string) => {
    const vehicle = vehicles.find((v) => v.number === number);
    return vehicle ? `/vehicles/${vehicle.id}` : undefined;
};

/** The order a delivery was raised for (matched on vendor + customer). */
export const getOrderByDelivery = (delivery: Delivery) =>
    orders.find(
        (o) => o.vendor === delivery.vendor && o.customer === delivery.customer
    );
