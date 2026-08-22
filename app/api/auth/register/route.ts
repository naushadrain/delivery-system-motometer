import prisma from "@/lib/dbconnect";
import { hashPassword, signAuthToken } from "@/lib/auth";
import { isRoleName, type RoleName } from "@/lib/roles";

export const runtime = "nodejs";

const SELF_REGISTERABLE_ROLES: RoleName[] = ["VENDOR", "CUSTOMER"];

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return Response.json({ message: "Invalid request body." }, { status: 400 });
  }

  const { name, email, password, phone, role } = body as Record<string, unknown>;

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    password.length < 8
  ) {
    return Response.json(
      { message: "name, email and a password (min 8 characters) are required." },
      { status: 400 },
    );
  }

  const requestedRole = typeof role === "string" ? role.toUpperCase() : "CUSTOMER";

  if (!isRoleName(requestedRole) || !SELF_REGISTERABLE_ROLES.includes(requestedRole)) {
    return Response.json(
      { message: "Self-registration is only available for vendor or customer accounts." },
      { status: 403 },
    );
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  if (existing) {
    return Response.json({ message: "An account with this email already exists." }, { status: 409 });
  }

  const roleRow = await prisma.role.findUnique({ where: { name: requestedRole } });

  if (!roleRow) {
    return Response.json({ message: "Requested role is not configured." }, { status: 500 });
  }

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: await hashPassword(password),
      roleId: roleRow.id,
      phone: typeof phone === "string" ? phone.trim() : null,
    },
    include: { role: true },
  });

  const token = await signAuthToken({
    sub: user.id,
    email: user.email,
    role: user.role.name as RoleName,
  });

  return Response.json(
    {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role.name },
    },
    { status: 201 },
  );
}
