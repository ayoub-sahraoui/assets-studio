import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@/generated/prisma/client"

// Bump when schema changes so Next.js dev HMR discards stale cached PrismaClient instances
const PRISMA_SCHEMA_VERSION = "2026-12-12-v5-depth-plan"

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
  prismaVersion?: string
}

function createPrismaClient() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  })
  return new PrismaClient({ adapter })
}

export const prisma =
  globalForPrisma.prisma &&
  globalForPrisma.prismaVersion === PRISMA_SCHEMA_VERSION
    ? globalForPrisma.prisma
    : createPrismaClient()

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
  globalForPrisma.prismaVersion = PRISMA_SCHEMA_VERSION
}

export default prisma
