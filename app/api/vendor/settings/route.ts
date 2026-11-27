import { NextResponse } from "next/server";
import { AuthError, hashPassword, requireRole, verifyPassword } from "@/lib/auth";
import { clearAuthCookie } from "@/lib/auth-cookie";
import prisma from "@/lib/dbconnect";
import { Prisma } from "@/lib/generated/prisma/client";
import { vendorSettingsDelete, vendorSettingsUpdate } from "@/lib/validations/vendor-settings";
import { countOpenVendorOrders, getVendorSettings, lockActiveVendor } from "@/lib/vendor-settings";

const headers = { "Cache-Control": "private, no-store" };

function settingsError(error: unknown) {
    if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status, headers });
    console.error("Vendor settings request failed:", error);
    return Response.json({ message: "Settings are temporarily unavailable. Please try again." }, { status: 500, headers });
}

async function readJson(request: Request) {
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        throw new AuthError("Expected JSON settings data.", 415);
    }
    return request.json().catch(() => null);
}

async function confirmPassword(tx: Prisma.TransactionClient, userId: string, password: string) {
    const user = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { password: true } });
    if (!(await verifyPassword(password, user.password))) throw new AuthError("Your current password is incorrect.", 403);
}

export async function GET(request: Request) {
    try {
        const { sub } = await requireRole(request, ["VENDOR"]);
        return Response.json({ settings: await getVendorSettings(sub) }, { headers });
    } catch (error) {
        return settingsError(error);
    }
}

export async function PATCH(request: Request) {
    try {
        const { sub, sessionVersion } = await requireRole(request, ["VENDOR"]);
        const result = vendorSettingsUpdate.safeParse(await readJson(request));
        if (!result.success) return Response.json({ message: result.error.issues[0].message }, { status: 400, headers });
        const data = result.data;
        const signInAgain = await prisma.$transaction(async (tx) => {
            const id = await lockActiveVendor(tx, sub, sessionVersion);
            switch (data.section) {
                case "account": {
                    await confirmPassword(tx, sub, data.currentPassword);
                    await tx.user.update({
                        where: { id: sub },
                        data: { name: data.name, phone: data.phone },
                    });
                    await tx.vendor.update({ where: { id }, data: { ownerName: data.name, phone: data.phone } });
                    return false;
                }
                case "business":
                    await tx.vendor.update({
                        where: { id },
                        data: {
                            businessName: data.businessName, address: data.address,
                            storeName: data.storeName, storeAddress: data.storeAddress,
                            openingTime: data.openingTime || null, closingTime: data.closingTime || null,
                        },
                    });
                    return false;
                case "notifications":
                    await tx.vendor.update({
                        where: { id },
                        data: {
                            orderNotifications: data.orderNotifications,
                            deliveryNotifications: data.deliveryNotifications,
                            paymentNotifications: data.paymentNotifications,
                        },
                    });
                    return false;
                case "delivery":
                    await tx.vendor.update({
                        where: { id },
                        data: {
                            defaultVehicle: data.defaultVehicle,
                            defaultPickupAddress: data.defaultPickupAddress || null,
                            deliveryInstructions: data.deliveryInstructions || null,
                        },
                    });
                    return false;
                case "security":
                    await confirmPassword(tx, sub, data.currentPassword);
                    await tx.user.update({
                        where: { id: sub },
                        data: { password: await hashPassword(data.newPassword), sessionVersion: { increment: 1 } },
                    });
                    return true;
            }
        });

        if (signInAgain) {
            return clearAuthCookie(NextResponse.json({ signInAgain, message: "Changes saved. Sign in again to continue." }, { headers }));
        }
        return Response.json({ settings: await getVendorSettings(sub), message: "Settings saved." }, { headers });
    } catch (error) {
        return settingsError(error);
    }
}

export async function DELETE(request: Request) {
    try {
        const { sub, sessionVersion } = await requireRole(request, ["VENDOR"]);
        const result = vendorSettingsDelete.safeParse(await readJson(request));
        if (!result.success) return Response.json({ message: result.error.issues[0].message }, { status: 400, headers });

        const openOrderCount = await prisma.$transaction(async (tx) => {
            const vendorId = await lockActiveVendor(tx, sub, sessionVersion);
            await confirmPassword(tx, sub, result.data.currentPassword);
            const count = await countOpenVendorOrders(tx, vendorId);
            if (count > 0) return count;

            await tx.vendor.update({ where: { id: vendorId }, data: { status: "SUSPENDED" } });
            return 0;
        });
        if (openOrderCount > 0) {
            return Response.json({
                code: "VENDOR_ORDERS_INCOMPLETE",
                message: "Complete or cancel all open orders and deliveries before deleting your account.",
                openOrderCount,
            }, { status: 409, headers });
        }

        return clearAuthCookie(NextResponse.json({ message: "Your vendor account was deleted." }, { headers }));
    } catch (error) {
        return settingsError(error);
    }
}
