import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createFreshClient(): PrismaClient {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function resolveClient(): PrismaClient {
  const cached = globalForPrisma.prisma;
  if (
    cached &&
    typeof (cached as unknown as Record<string, unknown>).aiAgentSettings !== "undefined"
  ) {
    return cached;
  }

  // If schema changed while `next dev` was running, clear cached .prisma module so new models load
  if (process.env.NODE_ENV !== "production" && typeof require !== "undefined" && require.cache) {
    for (const key of Object.keys(require.cache)) {
      if (key.includes(".prisma") || key.includes("@prisma/client")) {
        delete require.cache[key];
      }
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const freshPkg = require("@prisma/client") as { PrismaClient: typeof PrismaClient };
      const fresh = new freshPkg.PrismaClient({ log: ["error", "warn"] });
      globalForPrisma.prisma = fresh;
      return fresh;
    } catch {
      // Fallback below
    }
  }

  const client = createFreshClient();
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = client;
  return client;
}

export const prisma = resolveClient();
