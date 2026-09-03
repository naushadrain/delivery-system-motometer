export type OrderProduct = {
    id: string;
    name: string;
    sku: string;
    category: string;
    price: number;
    stock: number;
};

export type OrderCustomer = {
    id: string;
    name: string;
    phone: string;
    email: string;
    address: string;
    area: string;
};

export const orderCustomers: OrderCustomer[] = [
    { id: "c-rahul", name: "Rahul Sharma", phone: "9812345678", email: "rahul@example.com", address: "Mid Baneshwor, House 24", area: "Baneshwor, Kathmandu" },
    { id: "c-sita", name: "Sita Thapa", phone: "9712345678", email: "sita@example.com", address: "Kalanki Chowk, Flat 3B", area: "Kalanki, Kathmandu" },
    { id: "c-anita", name: "Anita Shrestha", phone: "9845123456", email: "anita@example.com", address: "Patan Dhoka, Ward 3", area: "Patan, Lalitpur" },
];

export const orderProducts: OrderProduct[] = [
    { id: "ELE-001", name: "Wireless Headphones", sku: "ELE-001", category: "Electronics", price: 2500, stock: 24 },
    { id: "ELE-002", name: "Bluetooth Speaker", sku: "ELE-002", category: "Electronics", price: 3200, stock: 12 },
    { id: "ACC-001", name: "USB-C Cable", sku: "ACC-001", category: "Accessories", price: 650, stock: 48 },
    { id: "ACC-002", name: "Power Bank", sku: "ACC-002", category: "Accessories", price: 2800, stock: 8 },
];
