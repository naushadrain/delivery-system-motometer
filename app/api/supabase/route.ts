import prisma from "@/lib/dbconnect";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ConnectionResult = {
  status: "success" | "failure";
  message: string;
  checkedAt: string;
};

function failure(message: string, status = 503) {
  const body: ConnectionResult = {
    status: "failure",
    message,
    checkedAt: new Date().toISOString(),
  };

  return Response.json(body, { status });
}

/**
 * Runs a real round-trip query against the Supabase Postgres database via
 * Prisma, so "success" reflects an actual working connection, not just a
 * well-formed DATABASE_URL.
 *
 * @swagger
 * /api/supabase:
 *   get:
 *     summary: Database connection health check
 *     description: Runs SELECT 1 through Prisma against the Supabase Postgres database.
 *     tags: [System]
 *     responses:
 *       200: { description: Connection succeeded }
 *       500: { description: DATABASE_URL missing }
 *       503: { description: Connection failed }
 */
export async function GET() {
  if (!process.env.DATABASE_URL) {
    return failure(
      "Database is not configured. Set DATABASE_URL to the Prisma Postgres connection string.",
      500,
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (error) {
    return failure(
      error instanceof Error ? error.message : "Unable to reach the database.",
    );
  }

  const body: ConnectionResult = {
    status: "success",
    message: "Successfully connected to the Supabase Postgres database via Prisma.",
    checkedAt: new Date().toISOString(),
  };

  return Response.json(body);
}
