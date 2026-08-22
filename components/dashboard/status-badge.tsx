import { Badge } from "@/components/ui/badge";

export type StatusStyleMap = Record<string, string>;

export const orderStatusStyles: StatusStyleMap = {
    Pending: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    Processing: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    Ready: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400",
    "Out for Delivery":
        "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400",
    Delivered: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    Cancelled: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
};

export const deliveryStatusStyles: StatusStyleMap = {
    Pending: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    Assigned: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400",
    "On the Way": "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    Delivered: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
};

export const riderStatusStyles: StatusStyleMap = {
    Available: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    "On Delivery": "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    Offline: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

export const vendorStatusStyles: StatusStyleMap = {
    Active: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    Pending: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    Suspended: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    Rejected: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

export const vehicleStatusStyles: StatusStyleMap = {
    Available: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    Assigned: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400",
    "On Delivery": "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    Maintenance: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    Inactive: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

export const customerStatusStyles: StatusStyleMap = {
    Active: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    Inactive: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};

export const productStatusStyles: StatusStyleMap = {
    Active: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    "Low Stock": "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    "Out of Stock": "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
};

export const paymentStatusStyles: StatusStyleMap = {
    Paid: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400",
    Unpaid: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    COD: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

export function StatusBadge({
    status,
    styles,
}: {
    status: string;
    styles: StatusStyleMap;
}) {
    return (
        <Badge
            variant="secondary"
            className={`border-0 font-medium ${styles[status] ?? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
        >
            {status}
        </Badge>
    );
}
