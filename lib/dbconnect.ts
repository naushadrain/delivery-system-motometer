import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "Missing database configuration. Set DATABASE_URL to the Prisma Postgres connection string.",
  );
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaConstructor?: typeof PrismaClient;
};

const useDevCache = process.env.NODE_ENV !== "production";
const cachedClient = useDevCache ? globalForPrisma.prisma : undefined;

export const prisma =
  (globalForPrisma.prismaConstructor === PrismaClient ? cachedClient : undefined) ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (useDevCache) {
  if (cachedClient && cachedClient !== prisma) {
    void cachedClient.$disconnect().catch((error) => console.error("Old Prisma client cleanup failed:", error));
  }
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaConstructor = PrismaClient;
}

export default prisma;
