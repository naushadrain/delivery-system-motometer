import prisma from "@/lib/dbconnect";
import { signAuthToken, verifyPassword } from "@/lib/auth";
import type { RoleName } from "@/lib/roles";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return Response.json({ message: "Invalid request body." }, { status: 400 });
  }

  const { email, password } = body as Record<string, unknown>;

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return Response.json({ message: "email and password are required." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: { role: true },
  });

  if (!user || !user.isActive || !(await verifyPassword(password, user.password))) {
    return Response.json({ message: "Invalid email or password." }, { status: 401 });
  }

  const token = await signAuthToken({
    sub: user.id,
    email: user.email,
    role: user.role.name as RoleName,
  });

  return Response.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role.name },
  });
}
