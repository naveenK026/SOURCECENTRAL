import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __sourcecentralPrisma__: PrismaClient | undefined;
}

export function getPrismaClient(): PrismaClient | null {
  if (!process.env.DATABASE_URL) {
    return null;
  }

  if (!global.__sourcecentralPrisma__) {
    global.__sourcecentralPrisma__ = new PrismaClient();
  }

  return global.__sourcecentralPrisma__;
}
