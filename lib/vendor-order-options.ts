export type OrderLocation = {
    address: string;
    latitude: number | null;
    longitude: number | null;
};

export type OrderCustomer = {
    name: string;
    phone: string;
    email: string | null;
    location: OrderLocation | null;
};

export type OrderProduct = {
    id: string;
    name: string;
    sku: string | null;
    category: string;
    price: number;
    stock: number;
};
