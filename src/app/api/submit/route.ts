import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma, hashAadhaar } from '@/lib/db/client';

const submitSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/),
  area: z.string().min(1),
  aadhaar: z.string().length(12).regex(/^\d{12}$/),
  support: z.enum(['Yes', 'No', 'Undecided']),
  verifiedName: z.string().min(1),
  voterIdNumber: z.string().optional(),
  voterIdName: z.string().optional(),
  voterIdPhoto: z.string().optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const parsed = submitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message || 'Invalid submission data' },
      { status: 400 }
    );
  }

  const { phone, area, aadhaar, support, verifiedName, voterIdNumber, voterIdName, voterIdPhoto } = parsed.data;

  // Check for duplicate Aadhaar submission
  const aadhaarHash = hashAadhaar(aadhaar);
  const existing = await prisma.response.findUnique({
    where: { aadhaarHash },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json(
      { error: 'You have already submitted your response. Only one submission per Aadhaar is allowed.' },
      { status: 409 }
    );
  }

  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';
  const userAgent = request.headers.get('user-agent') ?? 'unknown';

  try {
    await prisma.response.create({
      data: {
        phone,
        area,
        aadhaarRaw: aadhaar, // Prisma extension auto-encrypts, hashes, and masks
        support,
        verifiedName,
        verifiedAt: new Date(),
        voterIdNumber: voterIdNumber || null,
        voterIdName: voterIdName || null,
        voterIdPhoto: voterIdPhoto || null,
        consentGiven: true,
        consentTimestamp: new Date(),
        ipAddress: ip,
        userAgent,
      } as any,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    // Prisma unique constraint violation (race condition fallback)
    if (err?.code === 'P2002') {
      return NextResponse.json(
        { error: 'You have already submitted your response.' },
        { status: 409 }
      );
    }
    console.error('Submit error:', err);
    return NextResponse.json(
      { error: 'Failed to save your response. Please try again.' },
      { status: 500 }
    );
  }
}
