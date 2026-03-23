import { PrismaClient } from '../../generated/prisma';
import { encryptAadhaar, decryptAadhaar, maskAadhaar } from '../crypto/encrypt';
import { hashAadhaar } from '../crypto/hash';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

const basePrisma = globalForPrisma.prisma || new PrismaClient();

export const prisma = basePrisma.$extends({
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

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = basePrisma;

export { encryptAadhaar, decryptAadhaar, maskAadhaar, hashAadhaar };
