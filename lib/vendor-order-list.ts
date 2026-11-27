export type VendorOrder = {
    id: string;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    item_count: number;
    total: number;
    payment_status: string;
    order_status: string;
    requires_delivery: boolean;
    created_at: string;
};

export function orderLabel(value: string) {
    return value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
