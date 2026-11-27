import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/lib/generated/prisma/client";

// next dev reloads modules on every save, so keep one client on globalThis
// instead of opening a new connection pool each time
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
    const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
    return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
