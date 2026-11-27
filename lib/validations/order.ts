import { z } from "zod";

const coordinate = z.number().finite().gte(-90).lte(90).nullable();

export const createVendorOrderSchema = z.object({
    customer: z.object({
        name: z.string().trim().min(2, "Customer name is required."),
        phone: z.string().trim().regex(/^9\d{9}$/, "Enter a valid 10-digit phone number."),
        email: z.string().trim().email("Enter a valid email address.").optional().or(z.literal("")),
    }),
    items: z.array(z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int().positive(),
        discount: z.number().int().nonnegative().default(0),
    })).min(1, "Please add at least one product."),
    paymentMethod: z.enum(["COD", "ONLINE", "CASH_STORE"]),
    paymentStatus: z.enum(["PENDING", "PAID"]),
    orderDiscount: z.number().nonnegative().default(0),
    requiresDelivery: z.boolean(),
    vehicleType: z.enum(["BIKE", "VAN"]).nullable(),
    pickup: z.object({
        address: z.string().trim().min(3, "Pickup address is required."),
        latitude: coordinate,
        longitude: z.number().finite().gte(-180).lte(180).nullable(),
    }),
    delivery: z.object({
        address: z.string().trim().min(3, "Delivery address is required."),
        latitude: coordinate,
        longitude: z.number().finite().gte(-180).lte(180).nullable(),
    }).nullable(),
    notes: z.string().max(500).optional().default(""),
}).superRefine((order, ctx) => {
    if (new Set(order.items.map((item) => item.productId)).size !== order.items.length) {
        ctx.addIssue({ code: "custom", path: ["items"], message: "Add each product once and adjust its quantity." });
    }
    if (order.requiresDelivery && !order.delivery) {
        ctx.addIssue({ code: "custom", path: ["delivery"], message: "Delivery details are required." });
    }
    if (order.requiresDelivery && !order.vehicleType) {
        ctx.addIssue({ code: "custom", path: ["vehicleType"], message: "Please select a vehicle type." });
    }
});

export type CreateVendorOrderInput = z.infer<typeof createVendorOrderSchema>;
