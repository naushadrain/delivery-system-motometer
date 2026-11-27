import { z } from "zod";

const currentPassword = z.string().min(1, "Enter your current password.").max(256);
const optionalTime = z.union([
    z.literal(""),
    z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a valid 24-hour time."),
]);

export const vendorSettingsUpdate = z.discriminatedUnion("section", [
    z.strictObject({
        section: z.literal("account"),
        name: z.string().trim().min(2, "Enter your name.").max(100),
        phone: z.string().trim().regex(/^9\d{9}$/, "Enter a valid 10-digit Nepal phone number."),
        currentPassword,
    }),
    z.object({
        section: z.literal("business"),
        businessName: z.string().trim().min(2, "Enter your business name.").max(150),
        address: z.string().trim().min(3, "Enter your business address.").max(255),
        storeName: z.string().trim().min(2, "Enter your store name.").max(150),
        storeAddress: z.string().trim().min(3, "Enter your store address.").max(255),
        openingTime: optionalTime,
        closingTime: optionalTime,
    }).refine(({ openingTime, closingTime }) => (!openingTime && !closingTime) || Boolean(openingTime && closingTime && openingTime !== closingTime), {
        message: "Enter different opening and closing times, or leave both blank.",
    }),
    z.object({
        section: z.literal("notifications"),
        orderNotifications: z.boolean(),
        deliveryNotifications: z.boolean(),
        paymentNotifications: z.boolean(),
    }),
    z.object({
        section: z.literal("security"),
        currentPassword,
        newPassword: z.string().min(8, "Use at least 8 characters for your new password.")
            .refine((value) => new TextEncoder().encode(value).length <= 72, "Use a password of at most 72 bytes."),
        confirmPassword: z.string(),
    }).refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
        message: "The new passwords do not match.",
    }),
    z.object({
        section: z.literal("delivery"),
        defaultVehicle: z.enum(["BIKE", "VAN"]),
        defaultPickupAddress: z.string().trim().max(255),
        deliveryInstructions: z.string().trim().max(500),
    }),
]);

export const vendorSettingsDelete = z.object({
    currentPassword,
    confirmation: z.literal("DELETE", { error: "Type DELETE to confirm account deletion." }),
});

export type VendorSettingsUpdate = z.infer<typeof vendorSettingsUpdate>;
