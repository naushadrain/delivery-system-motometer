export const deliveryStatusLabels = {
    PENDING: "Pending",
    PROCESSING: "Processing",
    READY: "Ready",
    OUT_FOR_DELIVERY: "Out for Delivery",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
} as const;

export type DeliveryOrderStatus = keyof typeof deliveryStatusLabels;
export const vendorDeliveryFee = { BIKE: 120, VAN: 350 } as const;

export type VendorDelivery = {
    orderNumber: string;
    customer: string;
    customerPhone: string;
    pickup: string;
    destination: string | null;
    vehicle: string | null;
    status: DeliveryOrderStatus;
    fee: number;
    requestedAt: string;
};

const deliveryDate = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    dateStyle: "medium",
    timeStyle: "short",
});

export function formatDeliveryDate(isoDate: string) {
    return deliveryDate.format(new Date(isoDate));
}

export function deliveryVehicleLabel(vehicle: string | null) {
    if (!vehicle) return "Not specified";
    return vehicle[0].toUpperCase() + vehicle.slice(1).toLowerCase();
}
