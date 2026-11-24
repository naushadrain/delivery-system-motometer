import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/dbconnect";

const deviceCookie = "vendor_registration_device";
const deviceIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const windowMs = 24 * 60 * 60 * 1000;
const attemptLimit = 5;

export function vendorRegistrationDevice(request: NextRequest) {
  const cookie = request.cookies.get(deviceCookie)?.value;
  const id = cookie && deviceIdPattern.test(cookie) ? cookie : randomUUID();
  return {
    id,
    json(body: unknown, init?: ResponseInit) {
      const response = NextResponse.json(body, init);
      if (cookie !== id) {
        response.cookies.set(deviceCookie, id, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/api/vendors/register",
          maxAge: 365 * 24 * 60 * 60,
        });
      }
      return response;
    },
  };
}

export async function registrationRetryAfter(deviceId: string) {
  return prisma.$transaction(async (tx) => {
    // The upsert locks the device row until the attempt is recorded.
    const [row] = await tx.$queryRaw<{ attempts: Date[] }[]>`
      INSERT INTO "vendor_registration_limits" ("deviceId", "attempts")
      VALUES (${deviceId}::uuid, '{}')
      ON CONFLICT ("deviceId") DO UPDATE SET "deviceId" = EXCLUDED."deviceId"
      RETURNING "attempts"
    `;
    const now = Date.now();
    const attempts = row.attempts.filter((attempt) => attempt.getTime() > now - windowMs);
    if (attempts.length >= attemptLimit) {
      return Math.ceil((attempts[0].getTime() + windowMs - now) / 1000);
    }
    await tx.vendorRegistrationLimit.update({
      where: { deviceId },
      data: { attempts: [...attempts, new Date(now)] },
    });
    return 0;
  });
}
