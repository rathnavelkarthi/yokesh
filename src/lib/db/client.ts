import { PrismaClient } from '@prisma/client';
import { encryptAadhaar, decryptAadhaar, maskAadhaar } from '../crypto/encrypt';
import { hashAadhaar } from '../crypto/hash';

const globalForPrisma = globalThis as unknown as { prisma: ReturnType<typeof createExtendedClient> };

function createExtendedClient() {
  const base = new PrismaClient();
  return base.$extends({
    query: {
      response: {
        async create({ args, query }) {
          if ((args.data as Record<string, unknown>).aadhaarRaw) {
            const raw = (args.data as Record<string, unknown>).aadhaarRaw as string;
            args.data.aadhaarEncrypted = encryptAadhaar(raw);
            args.data.aadhaarHash = hashAadhaar(raw);
            args.data.aadhaarMasked = maskAadhaar(raw);
            delete (args.data as Record<string, unknown>).aadhaarRaw;
          }
          return query(args);
        },
      },
    },
  });
}

// Lazy initialization — avoids PrismaClient crash when DATABASE_URL is empty at build time
function getPrisma() {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createExtendedClient();
  }
  return globalForPrisma.prisma;
}

// Use a proxy so the client is only instantiated on first property access (at runtime, not build time)
export const prisma = new Proxy({} as ReturnType<typeof createExtendedClient>, {
  get(_target, prop) {
    return (getPrisma() as any)[prop];
  },
});

export { encryptAadhaar, decryptAadhaar, maskAadhaar, hashAadhaar };
